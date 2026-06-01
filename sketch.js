// ======================================================
// 作業名稱：小怪獸知識逃脫任務
// 主題：Class 類別、陣列管理、滑鼠互動、鍵盤互動、碰撞判斷
// 適合：p5.js 物件導向入門作業
// ======================================================

// 小怪獸陣列
let monsters = [];

// 知識星星陣列
let foods = [];

// 作業黑洞陣列
let dangers = [];

// 爆炸粒子陣列
let particles = [];

// 浮動文字陣列
let floatTexts = [];

// 遊戲狀態
let score = 0;
let hearts = 5;
let targetScore = 25;
let gameSeconds = 60;
let startTime;
let gameState = "playing";

// 技能冷卻
let freezeUntil = 0;
let waveReadyAt = 0;

// ======================================================
// setup：初始化
// ======================================================
function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 100);
  textFont("Microsoft JhengHei");

  resetGame();
}

// ======================================================
// draw：主要遊戲迴圈
// ======================================================
function draw() {
  drawBackground();

  if (gameState === "playing") {
    playGame();
  }

  drawParticles();
  drawFloatTexts();
  drawUI();

  if (gameState === "win") {
    drawEndScreen("任務成功！", "小怪獸們成功收集知識，教室宇宙閃閃發光！");
  }

  if (gameState === "lose") {
    drawEndScreen("任務失敗！", "時間結束或生命值歸零，小怪獸需要重新訓練！");
  }
}

// ======================================================
// 遊戲進行中
// ======================================================
function playGame() {
  let remaining = getRemainingTime();
  let frozen = millis() < freezeUntil;

  if (remaining <= 0 || hearts <= 0) {
    gameState = "lose";
  }

  if (score >= targetScore) {
    gameState = "win";
  }

  // 等級會隨著分數提升
  let level = 1 + floor(score / 8);

  // 產生作業黑洞
  let spawnRate = max(45, 150 - level * 15);

  if (!frozen && frameCount % spawnRate === 0 && dangers.length < 3 + level) {
    dangers.push(new Danger());
  }

  // 繪製知識星星
  for (let i = foods.length - 1; i >= 0; i--) {
    foods[i].draw();

    if (foods[i].life <= 0) {
      foods.splice(i, 1);
    }
  }

  // 繪製作業黑洞
  for (let i = dangers.length - 1; i >= 0; i--) {
    dangers[i].update(frozen);
    dangers[i].draw();

    if (dangers[i].dead) {
      dangers.splice(i, 1);
    }
  }

  // 更新小怪獸
  for (let m of monsters) {
    m.update(frozen);
    m.draw();
    m.checkMouse();
    m.checkFood();
    m.checkDanger();
  }
}

// ======================================================
// 背景
// ======================================================
function drawBackground() {
  background(230, 40, 8);

  // 漸層背景
  for (let y = 0; y < height; y += 4) {
    let h = map(y, 0, height, 220, 285);
    stroke(h, 65, 12 + y / height * 20, 100);
    line(0, y, width, y);
  }

  // 浮誇光圈
  noStroke();
  blendMode(ADD);

  for (let i = 0; i < 5; i++) {
    let x = width * (0.15 + i * 0.2) + sin(frameCount * 0.01 + i) * 80;
    let y = height * (0.25 + (i % 2) * 0.4) + cos(frameCount * 0.012 + i) * 80;

    fill(280 + i * 12, 70, 80, 8);
    circle(x, y, 330 + sin(frameCount * 0.02 + i) * 60);
  }

  blendMode(BLEND);

  // 滑鼠指揮圈
  noFill();
  stroke(55, 80, 100, 70);
  strokeWeight(2);
  circle(mouseX, mouseY, 70 + sin(frameCount * 0.15) * 10);

  stroke(190, 70, 100, 35);
  circle(mouseX, mouseY, 120 + cos(frameCount * 0.12) * 10);
}

// ======================================================
// UI 介面
// ======================================================
function drawUI() {
  let remaining = getRemainingTime();
  let level = 1 + floor(score / 8);

  // 左上資訊面板
  rectMode(CORNER);
  noStroke();
  fill(230, 35, 5, 70);
  rect(20, 20, 330, 190, 22);

  stroke(0, 0, 100, 18);
  noFill();
  rect(20, 20, 330, 190, 22);

  noStroke();
  fill(0, 0, 100);
  textAlign(LEFT, TOP);
  textSize(22);
  textStyle(BOLD);
  text("小怪獸知識逃脫任務", 45, 42);

  textSize(15);
  textStyle(NORMAL);
  text("分數：" + score + " / " + targetScore, 45, 82);
  text("生命值：" + "❤️".repeat(max(0, hearts)), 45, 110);
  text("剩餘時間：" + remaining + " 秒", 45, 138);
  text("目前等級：" + level, 45, 166);

  // 右上操作說明
  fill(230, 35, 5, 60);
  rect(width - 390, 20, 360, 210, 22);

  fill(0, 0, 100, 90);
  textAlign(LEFT, TOP);
  textSize(16);
  textStyle(BOLD);
  text("操作說明", width - 360, 45);

  textStyle(NORMAL);
  textSize(14);
  text("滑鼠移動：嚇跑小怪獸", width - 360, 78);
  text("滑鼠點擊：放置知識星星", width - 360, 104);
  text("滑鼠拖曳：撒下知識星塵", width - 360, 130);
  text("空白鍵：全班安靜波", width - 360, 156);
  text("A：新增小怪獸　R：重新開始", width - 360, 182);

  drawSkillBar();
}

// ======================================================
// 技能冷卻條
// ======================================================
function drawSkillBar() {
  let x = width / 2 - 180;
  let y = 28;
  let w = 360;
  let h = 26;

  let cooldown = max(0, waveReadyAt - millis());
  let ready = cooldown <= 0;

  rectMode(CORNER);
  noStroke();
  fill(230, 40, 5, 65);
  rect(x, y, w, h, 99);

  if (ready) {
    fill(55, 80, 100, 90);
    rect(x, y, w, h, 99);
  } else {
    let progress = map(cooldown, 7000, 0, 0, w);
    fill(190, 70, 100, 80);
    rect(x, y, progress, h, 99);
  }

  fill(0, 0, 100);
  textAlign(CENTER, CENTER);
  textSize(13);
  textStyle(BOLD);

  if (ready) {
    text("空白鍵：全班安靜波 READY", x + w / 2, y + h / 2);
  } else {
    text("技能冷卻中 " + ceil(cooldown / 1000) + " 秒", x + w / 2, y + h / 2);
  }
}

// ======================================================
// 結束畫面
// ======================================================
function drawEndScreen(title, subtitle) {
  rectMode(CENTER);
  noStroke();
  fill(230, 40, 5, 82);
  rect(width / 2, height / 2, min(width - 80, 760), 300, 32);

  stroke(0, 0, 100, 25);
  strokeWeight(2);
  noFill();
  rect(width / 2, height / 2, min(width - 80, 760), 300, 32);

  noStroke();
  fill(0, 0, 100);
  textAlign(CENTER, CENTER);
  textSize(46);
  textStyle(BOLD);
  text(title, width / 2, height / 2 - 70);

  textSize(20);
  textStyle(NORMAL);
  text(subtitle, width / 2, height / 2 - 15);

  textSize(16);
  fill(0, 0, 100, 80);
  text("最後分數：" + score + "　｜　點擊畫面或按 R 重新開始", width / 2, height / 2 + 55);
}

// ======================================================
// 取得剩餘時間
// ======================================================
function getRemainingTime() {
  if (gameState !== "playing") {
    return max(0, gameSeconds - floor((millis() - startTime) / 1000));
  }

  return max(0, gameSeconds - floor((millis() - startTime) / 1000));
}

// ======================================================
// 滑鼠點擊：放置知識星星
// ======================================================
function mousePressed() {
  if (gameState !== "playing") {
    resetGame();
    return;
  }

  addFood(mouseX, mouseY, true);
}

// ======================================================
// 滑鼠拖曳：連續撒下知識星塵
// ======================================================
function mouseDragged() {
  if (gameState === "playing" && frameCount % 6 === 0) {
    addFood(mouseX, mouseY, false);
  }
}

// ======================================================
// 鍵盤互動
// ======================================================
function keyPressed() {
  if (key === "r" || key === "R") {
    resetGame();
  }

  if (gameState !== "playing") {
    return;
  }

  if (key === "a" || key === "A") {
    monsters.push(new Monster({
      p: createVector(random(width), random(height)),
      r: random(28, 55)
    }));

    floatTexts.push(new FloatText(width / 2, height - 80, "新增一隻小怪獸！", 55));
  }

  if (key === " ") {
    useFreezeWave();
  }
}

// ======================================================
// 全班安靜波
// ======================================================
function useFreezeWave() {
  if (millis() < waveReadyAt) {
    floatTexts.push(new FloatText(width / 2, height - 80, "技能還在冷卻中！", 0));
    return;
  }

  freezeUntil = millis() + 2500;
  waveReadyAt = millis() + 7000;

  createExplosion(width / 2, height / 2, 80, 190);
  floatTexts.push(new FloatText(width / 2, height / 2, "全班安靜波啟動！", 190));
}

// ======================================================
// 新增知識星星
// ======================================================
function addFood(x, y, big) {
  if (foods.length > 35) {
    foods.shift();
  }

  foods.push(new Food(x, y, big));
  createExplosion(x, y, big ? 20 : 8, 55);
}

// ======================================================
// 重置遊戲
// ======================================================
function resetGame() {
  monsters = [];
  foods = [];
  dangers = [];
  particles = [];
  floatTexts = [];

  score = 0;
  hearts = 5;
  startTime = millis();
  freezeUntil = 0;
  waveReadyAt = 0;
  gameState = "playing";

  for (let i = 0; i < 10; i++) {
    monsters.push(new Monster({
      p: createVector(random(width), random(height)),
      r: random(30, 60)
    }));
  }

  for (let i = 0; i < 8; i++) {
    foods.push(new Food(random(80, width - 80), random(100, height - 80), false));
  }
}

// ======================================================
// 產生爆炸粒子
// ======================================================
function createExplosion(x, y, amount, hue) {
  for (let i = 0; i < amount; i++) {
    particles.push(new Particle(x, y, hue));
  }
}

// ======================================================
// 粒子繪製
// ======================================================
function drawParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();

    if (particles[i].life <= 0) {
      particles.splice(i, 1);
    }
  }
}

// ======================================================
// 浮動文字繪製
// ======================================================
function drawFloatTexts() {
  for (let i = floatTexts.length - 1; i >= 0; i--) {
    floatTexts[i].update();
    floatTexts[i].draw();

    if (floatTexts[i].life <= 0) {
      floatTexts.splice(i, 1);
    }
  }
}

// ======================================================
// 視窗調整
// ======================================================
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// ======================================================
// 小怪獸類別
// ======================================================
class Monster {
  constructor(args) {
    this.r = args.r || 50;
    this.p = args.p || createVector(width / 2, height / 2);
    this.v = createVector(random(-1.5, 1.5), random(-1.5, 1.5));
    this.a = createVector(0, 0);

    this.color = random([
      "#FF6B6B",
      "#4ECDC4",
      "#FFE66D",
      "#FF9F1C",
      "#B8F7D4",
      "#A29BFE"
    ]);

    this.mode = "happy";
    this.rId = random(1000);
    this.energy = 0;
  }

  draw() {
    push();

    translate(this.p.x, this.p.y);

    if (this.mode === "scared") {
      fill(0, 0, 100);
    } else if (this.mode === "hungry") {
      fill(55, 80, 100);
    } else {
      fill(this.color);
    }

    noStroke();

    // 小怪獸波浪身體
    beginShape();

    for (let angle = 0; angle < TWO_PI; angle += 0.1) {
      let offset = map(
        sin(angle * 5 + frameCount * 0.1 + this.rId),
        -1,
        1,
        -5,
        5
      );

      let rWave = this.r + offset + this.energy;
      let x = rWave * cos(angle);
      let y = rWave * sin(angle);

      vertex(x, y);
    }

    endShape(CLOSE);

    // 眼睛
    fill(255);
    ellipse(-this.r * 0.18, -this.r / 5, this.r / 2.2, this.r / 1.8);
    ellipse(this.r * 0.18, -this.r / 5, this.r / 2.2, this.r / 1.8);

    fill(0);

    if (this.mode === "scared") {
      ellipse(-this.r * 0.18, -this.r / 5, this.r / 8, this.r / 8);
      ellipse(this.r * 0.18, -this.r / 5, this.r / 8, this.r / 8);
    } else {
      ellipse(-this.r * 0.18, -this.r / 5, this.r / 5, this.r / 5);
      ellipse(this.r * 0.18, -this.r / 5, this.r / 5, this.r / 5);
    }

    // 嘴巴
    noFill();
    stroke(0);
    strokeWeight(2);

    if (this.mode === "scared") {
      ellipse(0, this.r / 3, this.r / 3, this.r / 4);
    } else if (this.mode === "hungry") {
      arc(0, this.r / 3, this.r / 1.8, this.r / 3, PI, TWO_PI);
    } else {
      arc(0, this.r / 3, this.r / 2, this.r / 4, 0, PI);
    }

    pop();
  }

  update(frozen) {
    if (frozen) {
      return;
    }

    this.seekFood();
    this.wander();

    this.p.add(this.v);
    this.v.add(this.a);
    this.v.limit(4);
    this.v.mult(0.985);

    // 碰牆反彈
    if (this.p.x < this.r) {
      this.p.x = this.r;
      this.v.x *= -1;
    }

    if (this.p.x > width - this.r) {
      this.p.x = width - this.r;
      this.v.x *= -1;
    }

    if (this.p.y < this.r) {
      this.p.y = this.r;
      this.v.y *= -1;
    }

    if (this.p.y > height - this.r) {
      this.p.y = height - this.r;
      this.v.y *= -1;
    }

    this.a.mult(0);
    this.energy *= 0.86;
  }

  wander() {
    let angle = noise(this.rId, frameCount * 0.01) * TWO_PI * 2;
    let force = p5.Vector.fromAngle(angle);
    force.setMag(0.03);
    this.a.add(force);
  }

  seekFood() {
    let nearest = null;
    let nearestD = 99999;

    for (let f of foods) {
      let d = dist(this.p.x, this.p.y, f.p.x, f.p.y);

      if (d < nearestD) {
        nearestD = d;
        nearest = f;
      }
    }

    if (nearest && nearestD < 260) {
      this.mode = "hungry";

      let force = p5.Vector.sub(nearest.p, this.p);
      force.setMag(0.08);
      this.a.add(force);
    } else {
      this.mode = "happy";
    }
  }

  checkMouse() {
    let d = dist(mouseX, mouseY, this.p.x, this.p.y);

    if (d < this.r + 70) {
      this.mode = "scared";

      let mouseV = createVector(mouseX, mouseY);
      let fleeForce = p5.Vector.sub(this.p, mouseV);
      fleeForce.setMag(0.7);

      this.a.add(fleeForce);
    }
  }

  checkFood() {
    for (let i = foods.length - 1; i >= 0; i--) {
      let f = foods[i];
      let d = dist(this.p.x, this.p.y, f.p.x, f.p.y);

      if (d < this.r + f.r) {
        score++;
        this.energy = 12;

        createExplosion(f.p.x, f.p.y, 28, 55);
        floatTexts.push(new FloatText(f.p.x, f.p.y, "+1 知識吸收！", 55));

        foods.splice(i, 1);
      }
    }
  }

  checkDanger() {
    for (let i = dangers.length - 1; i >= 0; i--) {
      let dgr = dangers[i];
      let d = dist(this.p.x, this.p.y, dgr.p.x, dgr.p.y);

      if (d < this.r + dgr.r) {
        hearts--;
        this.mode = "scared";
        this.energy = 20;

        createExplosion(this.p.x, this.p.y, 45, 0);
        floatTexts.push(new FloatText(this.p.x, this.p.y, "-1 生命！", 0));

        dangers.splice(i, 1);
        break;
      }
    }
  }
}

// ======================================================
// 知識星星類別
// ======================================================
class Food {
  constructor(x, y, big) {
    this.p = createVector(x, y);
    this.r = big ? 17 : 11;
    this.life = big ? 800 : 520;
    this.rot = random(TWO_PI);
  }

  draw() {
    this.life--;

    push();
    translate(this.p.x, this.p.y);
    rotate(this.rot + frameCount * 0.04);

    noStroke();
    blendMode(ADD);

    fill(55, 80, 100, 30);
    circle(0, 0, this.r * 4);

    fill(55, 90, 100, 90);
    drawStar(0, 0, this.r * 0.6, this.r * 1.3, 5);

    blendMode(BLEND);
    pop();
  }
}

// ======================================================
// 作業黑洞類別
// ======================================================
class Danger {
  constructor() {
    this.p = createVector(random(80, width - 80), random(90, height - 90));
    this.v = p5.Vector.random2D();
    this.v.setMag(random(1.2, 2.8));
    this.r = random(24, 42);
    this.dead = false;
    this.rot = random(TWO_PI);
  }

  update(frozen) {
    if (frozen) {
      return;
    }

    this.p.add(this.v);
    this.rot += 0.08;

    if (this.p.x < this.r || this.p.x > width - this.r) {
      this.v.x *= -1;
    }

    if (this.p.y < this.r || this.p.y > height - this.r) {
      this.v.y *= -1;
    }
  }

  draw() {
    push();
    translate(this.p.x, this.p.y);
    rotate(this.rot);

    blendMode(ADD);
    noStroke();

    fill(0, 90, 90, 30);
    circle(0, 0, this.r * 3);

    fill(0, 85, 80, 85);
    circle(0, 0, this.r * 2);

    fill(0, 0, 0, 85);
    circle(0, 0, this.r * 1.1);

    stroke(0, 80, 100, 80);
    strokeWeight(3);
    noFill();
    arc(0, 0, this.r * 2.3, this.r * 2.3, 0, PI);

    blendMode(BLEND);
    pop();
  }
}

// ======================================================
// 粒子類別
// ======================================================
class Particle {
  constructor(x, y, hue) {
    this.p = createVector(x, y);
    this.v = p5.Vector.random2D();
    this.v.setMag(random(1, 7));
    this.hue = hue + random(-20, 20);
    this.life = random(35, 80);
    this.size = random(3, 8);
  }

  update() {
    this.p.add(this.v);
    this.v.mult(0.96);
    this.life -= 2;
  }

  draw() {
    noStroke();
    blendMode(ADD);
    fill(this.hue, 85, 100, this.life);
    circle(this.p.x, this.p.y, this.size);
    blendMode(BLEND);
  }
}

// ======================================================
// 浮動文字類別
// ======================================================
class FloatText {
  constructor(x, y, txt, hue) {
    this.p = createVector(x, y);
    this.txt = txt;
    this.hue = hue;
    this.life = 90;
  }

  update() {
    this.p.y -= 0.8;
    this.life -= 1.5;
  }

  draw() {
    textAlign(CENTER, CENTER);
    textSize(18);
    textStyle(BOLD);

    fill(0, 0, 0, this.life);
    text(this.txt, this.p.x + 2, this.p.y + 2);

    fill(this.hue, 75, 100, this.life);
    text(this.txt, this.p.x, this.p.y);
  }
}

// ======================================================
// 星星繪製函數
// ======================================================
function drawStar(x, y, radius1, radius2, npoints) {
  let angle = TWO_PI / npoints;
  let halfAngle = angle / 2.0;

  beginShape();

  for (let a = -PI / 2; a < TWO_PI - PI / 2; a += angle) {
    let sx = x + cos(a) * radius2;
    let sy = y + sin(a) * radius2;
    vertex(sx, sy);

    sx = x + cos(a + halfAngle) * radius1;
    sy = y + sin(a + halfAngle) * radius1;
    vertex(sx, sy);
  }

  endShape(CLOSE);
}