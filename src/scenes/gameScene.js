import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../constant";

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: "GameScene" });
  }
  preload() {}

  create() {
    this.createBackground();
    this.lanePositions = [
      GAME_HEIGHT * 0.75,
      GAME_HEIGHT * 0.6,
      GAME_HEIGHT * 0.45,
      GAME_HEIGHT * 0.28,
      GAME_HEIGHT * 0.12,
    ];

    this.currentLane = 0;
    this.player = this.add
      .text(this.scale.width / 2, this.lanePositions[0], "🐸", {
        fontSize: "32px",
      })
      .setOrigin(0.5)
      .setDepth(6);
    this.playerStep = 60;
    this.minX = this.scale.width * 0.08;
    this.maxX = this.scale.width * 0.92;
    this.cursors = this.input.keyboard.createCursorKeys();

    this.obstacles = [];
    this.obstacleLabels = [];
    this.levelEmojis = ["🐌", "🐢", "🐇", "🦌", "🚲", "🚗", "✈️", "🚀", "☄️"];
    const laneConfigs = [
      { lane: 1, speed: 1, color: 0xe74c3c, count: 3 },
      { lane: 2, speed: -1.5, color: 0xe67e22, count: 2 },
      { lane: 3, speed: 1.5, color: 0x9b59b6, count: 3 },
      { lane: 4, speed: -0.5, color: 0x3498db, count: 2 },
    ];

    laneConfigs.forEach((config) => {
      for (let i = 0; i < config.count; i++) {
        const x = (GAME_WIDTH / config.count) * i + 80;
        const obs = this.add.rectangle(
          x,
          this.lanePositions[config.lane],
          60,
          35,
          config.color,
        );
        obs.speed = config.speed;
        this.obstacles.push(obs);
        const label = this.add
          .text(x, this.lanePositions[config.lane], "🐌", {
            fontSize: "24px",
          })
          .setOrigin(0.5)
          .setDepth(6);
        label.speed = config.speed;
        this.obstacleLabels.push(label);
      }
    });

    this.canMove = true;
    this.isHit = false;
    this.isGameOver = false;

    // lives and score functions
    this.lives = 3;
    this.score = 0;

    //levels
    this.level = 1;

    this.createTouchControls();
    this.createHud();
    this.updateObstacleEmojis();
  }

  createBackground() {
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x1a1a2e,
    );

    const grassWidth = 40;
    const roadX = grassWidth;
    const roadWidth = GAME_WIDTH - grassWidth * 2;

    this.add.rectangle(
      grassWidth / 2,
      GAME_HEIGHT / 2,
      grassWidth,
      GAME_HEIGHT,
      0x3ddc6a,
    );
    this.add.rectangle(
      GAME_WIDTH - grassWidth / 2,
      GAME_HEIGHT / 2,
      grassWidth,
      GAME_HEIGHT,
      0x3ddc6a,
    );

    this.add.rectangle(
      roadX + roadWidth / 2,
      GAME_HEIGHT / 2,
      roadWidth,
      GAME_HEIGHT,
      0x37474f,
    );

    const laneCount = 4;
    const laneWidth = roadWidth / laneCount;
    const dashWidth = 6;
    const dashHeight = 24;
    const dashGap = 18;

    for (let i = 1; i < laneCount; i += 1) {
      const x = roadX + laneWidth * i;
      for (let y = dashHeight / 2; y < GAME_HEIGHT; y += dashHeight + dashGap) {
        this.add.rectangle(x, y, dashWidth, dashHeight, 0xffd54f);
      }
    }
  }

  createHud() {
    this.livesText = this.add
      .text(16, 8, "♥ 3", { fontSize: "20px", color: "#ffffff" })
      .setOrigin(0, 0)
      .setShadow(2, 2, "#000000", 2, false, true)
      .setDepth(21);

    this.levelText = this.add
      .text(this.scale.width / 2, 8, "Level 1", {
        fontSize: "20px",
        color: "#ffd54f",
        fontStyle: "bold",
      })
      .setOrigin(0.5, 0)
      .setShadow(2, 2, "#000000", 2, false, true)
      .setDepth(21);

    this.scoreText = this.add
      .text(this.scale.width - 16, 8, "Score: 0", {
        fontSize: "20px",
        color: "#ffffff",
      })
      .setOrigin(1, 0)
      .setShadow(2, 2, "#000000", 2, false, true)
      .setDepth(21);
  }
  update() {
    if (this.isGameOver) return;
    if (!this.canMove) return;

    if (this.cursors.down.isDown) {
      this.handleMove("down");
    }
    if (this.cursors.up.isDown && this.currentLane < 4) {
      this.handleMove("up");
    }
    if (this.cursors.left.isDown) {
      this.handleMove("left");
    }
    if (this.cursors.right.isDown) {
      this.handleMove("right");
    }

    this.obstacles.forEach((obs) => {
      obs.x += obs.speed;

      if (obs.speed > 0 && obs.x > 520) {
        obs.x = -40;
      }
      if (obs.speed < 0 && obs.x < -40) {
        obs.x = 520;
      }
    });

    this.obstacleLabels.forEach((label) => {
      label.x += label.speed;
      if (label.speed > 0 && label.x > 520) label.x = -40;
      if (label.speed < 0 && label.x < -40) label.x = 520;
    });

    this.obstacles.forEach((obs) => {
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        obs.x,
        obs.y,
      );
      if (dist < 40 && !this.isHit) {
        this.isHit = true;
        this.cameras.main.shake(250, 0.01);
        this.lives -= 1;
        this.livesText.setText("♥ " + this.lives);
        this.player.setAlpha(0.2);

        this.time.delayedCall(300, () => {
          this.player.setAlpha(1);
          this.currentLane = 0;
          this.player.x = this.scale.width / 2;
          this.player.y = this.lanePositions[0];
          this.isHit = false;

          if (this.lives <= 0) {
            this.showGameOver();
          }
        });
      }
    });
  }

  showGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    const prevBest = Number(localStorage.getItem("bestScore")) || 0;
    const bestScore = this.score > prevBest ? this.score : prevBest;
    if (this.score > prevBest) {
      localStorage.setItem("bestScore", String(this.score));
    }
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x000000,
      0.7,
    );
    this.add
      .text(this.scale.width / 2, 240, "Game-Over", {
        fontSize: "48px",
        color: "#ff0000",
      })
      .setOrigin(0.5);
    this.add
      .text(this.scale.width / 2, 300, `🏆 Best: ${bestScore}`, {
        fontSize: "20px",
        color: "#ffd54f",
      })
      .setOrigin(0.5)
      .setDepth(21);
    const restartBtn = this.add
      .text(this.scale.width / 2, 400, "[ Restart ]", {
        fontSize: "28px",
        color: "#00ff88",
      })
      .setOrigin(0.5)
      .setInteractive();
    restartBtn.on("pointerdown", () => {
      this.scene.restart();
    });
    const menuBtn = this.add
      .text(this.scale.width / 2, 460, "[ Menu ]", {
        fontSize: "22px",
        color: "#aaaaaa",
      })
      .setOrigin(0.5)
      .setInteractive();
    menuBtn.on("pointerdown", () => {
      this.scene.start("MenuScene");
    });
  }
  levelUp() {
    this.level += 1;
    this.score += 50;
    this.currentLane = 0;
    this.player.y = this.lanePositions[0];

    this.levelText.setText("level " + this.level);
    this.scoreText.setText("Score :" + this.score);

    this.obstacles.forEach((obs) => {
      obs.speed = obs.speed > 0 ? obs.speed + 0.2 : obs.speed - 0.2;
    });
    this.obstacleLabels.forEach((label) => {
      label.speed = label.speed > 0 ? label.speed + 0.2 : label.speed - 0.2;
    });
    this.updateObstacleEmojis();
    this.showLevelUpEffect();
  }
  showLevelUpEffect() {
    const flash = this.add
      .rectangle(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        GAME_WIDTH,
        GAME_HEIGHT,
        0xffffff,
        0.6,
      )
      .setDepth(28);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 350,
      onComplete: () => flash.destroy(),
    });
    this.tweens.add({
      targets: this.levelText,
      scaleX: 1.6,
      scaleY: 1.6,
      duration: 180,
      yoyo: true,
    });
    const colors = [0xff6b6b, 0xffd54f, 0x69f0ae, 0x40c4ff, 0xff80ab];
    for (let i = 0; i < 20; i++) {
      const x = Phaser.Math.Between(60, GAME_WIDTH - 60);
      const y = Phaser.Math.Between(100, 400);
      const dot = this.add
        .rectangle(
          x,
          y,
          8,
          8,
          colors[Phaser.Math.Between(0, colors.length - 1)],
        )
        .setDepth(29);
      this.tweens.add({
        targets: dot,
        y: y - Phaser.Math.Between(60, 140),
        alpha: 0,
        duration: Phaser.Math.Between(400, 800),
        onComplete: () => dot.destroy(),
      });
    }
  }
  updateObstacleEmojis() {
    const index = Math.min(this.level - 1, this.levelEmojis.length - 1);
    const emoji = this.levelEmojis[index];
    this.obstacleLabels.forEach((label) => label.setText(emoji));
  }
  //For MOBIlE usage
  createTouchControls() {
    const btnStyle = { fontSize: "28px", color: "#ffffff" };
    const alpha = 0.35;
    const size = 45;
    const dpadX = this.scale.width / 2;
    const dpadY = this.scale.height - 65;
    const gap = 40;

    const makeBtn = (x, y, label, dir) => {
      this.add
        .circle(x, y, size / 2, 0xffffff, alpha)
        .setInteractive({ useHandCursor: true })
        .setDepth(10)
        .on("pointerdown", () => this.handleMove(dir));
      this.add.text(x, y, label, btnStyle).setOrigin(0.5).setDepth(11);
    };

    makeBtn(dpadX, dpadY - gap, "^", "up");
    makeBtn(dpadX, dpadY + gap, "v", "down");
    makeBtn(dpadX - gap, dpadY, "<", "left");
    makeBtn(dpadX + gap, dpadY, ">", "right");
  }

  handleMove(direction) {
    if (!this.canMove || this.isGameOver) return;

    if (direction === "up" && this.currentLane < 4) {
      this.canMove = false;
      this.currentLane += 1;
      this.player.y = this.lanePositions[this.currentLane];
      this.tweens.add({
        targets: this.player,
        scaleX: 1.3,
        scaleY: 0.7,
        duration: 80,
        yoyo: true,
        ease: "Sine.InOut",
      });

      this.time.delayedCall(200, () => {
        this.canMove = true;
        this.score += 10;
        this.scoreText.setText("Score: " + this.score);

        if (this.currentLane === 4) {
          this.levelUp();
        }
      });
    }

    if (direction === "down" && this.currentLane > 0) {
      this.canMove = false;
      this.currentLane -= 1;
      this.player.y = this.lanePositions[this.currentLane];
      this.tweens.add({
        targets: this.player,
        scaleX: 1.3,
        scaleY: 0.7,
        duration: 80,
        yoyo: true,
        ease: "Sine.InOut",
      });

      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }

    if (direction === "left") {
      this.canMove = false;
      this.player.x = Math.max(this.minX, this.player.x - this.playerStep);
      this.tweens.add({
        targets: this.player,
        scaleX: 1.3,
        scaleY: 0.7,
        duration: 80,
        yoyo: true,
        ease: "Sine.InOut",
      });

      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }

    if (direction === "right") {
      this.canMove = false;
      this.player.x = Math.min(this.maxX, this.player.x + this.playerStep);
      this.tweens.add({
        targets: this.player,
        scaleX: 1.3,
        scaleY: 0.7,
        duration: 80,
        yoyo: true,
        ease: "Sine.InOut",
      });

      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }
  }
}
