let creatures = [];
let bullets = [];
const colors = ['#cdb4db', '#bde0fe', '#ffdac1', '#e2f0cb', '#b5ead7', '#7ebdc2'];
let lastSpawnTime = 0;
let score = 0;
let timer = 30;
let gameState = "PLAY"; // PLAY or GAMEOVER
let startTime;

function setup() {
  createCanvas(windowWidth, windowHeight);
  resetGame();
  noCursor(); // 隱藏原生鼠標
}

function draw() {
  background(0); // 全螢幕黑色背景

  if (gameState === "PLAY") {
    updateGame();
    drawGame();
  } else {
    drawGameOver();
  }

  drawCustomCursor();
}

function resetGame() {
  creatures = [];
  bullets = [];
  score = 0;
  timer = 30;
  gameState = "PLAY";
  startTime = millis();
  lastSpawnTime = millis();
  // 初始產生 20 個物件（增加數量）
  for (let i = 0; i < 20; i++) {
    creatures.push(new Creature());
  }
}

function updateGame() {
  // 計算倒數計時
  let elapsed = int((millis() - startTime) / 1000);
  timer = 30 - elapsed;

  if (timer <= 0) {
    timer = 0;
    gameState = "GAMEOVER";
  }

  // 每隔 0.5 秒產生一個新物件 (大幅提高頻率)
  if (millis() - lastSpawnTime > 500) {
    creatures.push(new Creature());
    lastSpawnTime = millis();
  }

  // 按住左鍵發射子彈
  if (mouseIsPressed && mouseButton === LEFT && frameCount % 5 === 0) {
    bullets.push(new Bullet(mouseX, height - 40));
  }

  // 更新子彈
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].update();
    if (bullets[i].y < 0) {
      bullets.splice(i, 1);
    }
  }

  // 更新並繪製所有物件
  for (let i = creatures.length - 1; i >= 0; i--) {
    creatures[i].update();
    
    // 檢查子彈碰撞
    for (let j = bullets.length - 1; j >= 0; j--) {
      let d = dist(bullets[j].x, bullets[j].y, creatures[i].x, creatures[i].y);
      if (d < creatures[i].size / 2) {
        creatures.splice(i, 1);
        bullets.splice(j, 1);
        score++;
        break;
      }
    }
  }
}

function drawGame() {
  for (let b of bullets) b.display();
  for (let c of creatures) c.display();

  // 顯示 UI
  fill(255);
  textSize(24);
  textAlign(RIGHT, TOP);
  text(`時間: ${timer}s`, width - 20, 20);
  text(`得分: ${score}`, width - 20, 50);
}

function drawGameOver() {
  textAlign(CENTER, CENTER);
  fill(255);
  textSize(64);
  text("遊戲結束", width / 2, height / 2 - 50);
  textSize(32);
  text(`最終得分: ${score}`, width / 2, height / 2 + 20);

  // 繪製按鈕
  fill(255, 100, 100);
  rectMode(CENTER);
  rect(width / 2, height / 2 + 100, 200, 50, 10);
  fill(255);
  text("再次遊玩", width / 2, height / 2 + 100);
}

function drawCustomCursor() {
  push();
  // 遊戲進行時固定在底部，結束後恢復自由移動以便點擊按鈕
  let cursorY = (gameState === "PLAY") ? height - 40 : mouseY;
  translate(mouseX, cursorY);
  stroke(255);
  strokeWeight(2);
  noFill();
  // 畫一個簡易飛鏢
  line(-15, 0, 15, 0);
  line(0, -15, 0, 15);
  ellipse(0, 0, 10);
  pop();
}

function mousePressed() {
  if (gameState === "GAMEOVER") {
    // 判斷是否點擊到重新開始按鈕
    if (mouseX > width / 2 - 100 && mouseX < width / 2 + 100 &&
        mouseY > height / 2 + 75 && mouseY < height / 2 + 125) {
      resetGame();
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 子彈類別
class Bullet {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 10;
  }
  update() {
    this.y -= this.speed;
  }
  display() {
    fill(255, 255, 0);
    noStroke();
    ellipse(this.x, this.y, 5, 15);
  }
}

// 使用 ES6 Class 定義物件
class Creature {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.size = random(50, 120);
    this.color = color(random(colors));
    this.isRound = false;
    // 隨機移動速度
    this.vx = random(-2, 2);
    this.vy = random(-2, 2);
  }

  update() {
    // 更新位置
    this.x += this.vx;
    this.y += this.vy;

    // 邊界檢查（碰到邊緣就反彈）
    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;

    // 判斷發射器是否靠近物件 (固定 Y 軸)
    let d = dist(mouseX, height - 40, this.x, this.y);
    this.isRound = (d < this.size);
  }

  display() {
    push();
    translate(this.x, this.y);
    
    // 繪製身體
    fill(this.color);
    noStroke();
    
    if (this.isRound) {
      // 滑鼠靠近時變為圓形
      ellipse(0, 0, this.size);
    } else {
      // 星狀面弧外表 (使用 vertex 繪製多角形)
      beginShape();
      let points = 10;
      for (let i = 0; i < points; i++) {
        let angle = TWO_PI / points * i;
        // 交替半徑產生星狀感
        let r = (i % 2 === 0) ? this.size / 2 : this.size / 3;
        let vx = r * cos(angle);
        let vy = r * sin(angle);
        vertex(vx, vy);
      }
      endShape(CLOSE);
    }

    // 繪製眼睛 (白色)
    let eyeOffset = this.size * 0.2;
    let eyeSize = this.size * 0.25;
    fill(255);
    ellipse(-eyeOffset, -eyeOffset / 2, eyeSize); // 左眼
    ellipse(eyeOffset, -eyeOffset / 2, eyeSize);  // 右眼

    // 繪製眼球 (黑色，隨滑鼠移動)
    fill(0);
    this.drawPupil(-eyeOffset, -eyeOffset / 2, eyeSize);
    this.drawPupil(eyeOffset, -eyeOffset / 2, eyeSize);

    // 繪製圓弧笑嘴
    noFill();
    stroke(0);
    strokeWeight(2);
    arc(0, eyeOffset / 4, this.size * 0.4, this.size * 0.3, 0, PI);
    
    pop();
  }

  // 計算並繪製眼球位置
  drawPupil(ex, ey, es) {
    // 眼球現在會注視下方的發射器
    let angle = atan2((height - 40) - (this.y + ey), mouseX - (this.x + ex));
    // 限制眼球在眼白範圍內移動
    let distFromCenter = es * 0.2;
    let px = ex + cos(angle) * distFromCenter;
    let py = ey + sin(angle) * distFromCenter;
    ellipse(px, py, es * 0.5);
  }
}
