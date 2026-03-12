import Phaser from "phaser";

class Gamescene extends Phaser.Scene {
  constructor() {
    super({ key: "Gamescene" });
  }
  preload() {}

  create() {
    this.lanePositions = [480, 380, 280, 180, 80];
    this.lanePositions.forEach((y) => {
      this.add.line(0, y, 0, 0, 480, 0, 0xffffff, 0.15);
    });
    this.currentLane = 0;
    this.player = this.add.rectangle(
      240,
      this.lanePositions[this.currentLane],
      40,
      40,
      0xff00,
    );
    this.playerStep = 60;
    this.minX = 40;
    this.maxX = 440;
    this.cursors = this.input.keyboard.createCursorKeys();

    this.obstacles = [];
    const laneConfigs = [
      { lane: 1, speed: 1, color: 0xe74c3c, count: 3 },
      { lane: 2, speed: -1.5, color: 0xe67e22, count: 2 },
      { lane: 3, speed: 1.5, color: 0x9b59b6, count: 3 },
      { lane: 4, speed: -0.5, color: 0x3498db, count: 2 },
    ];

    laneConfigs.forEach((config) => {
      for (let i = 0; i < config.count; i++) {
        const x = (480 / config.count) * i + 80;
        const obs = this.add.rectangle(
          x,
          this.lanePositions[config.lane],
          60,
          35,
          config.color,
        );
        obs.speed = config.speed;
        this.obstacles.push(obs);
      }
    });

    this.canMove = true;
    this.isHit = false;
    this.isGameOver = false;

    // lives and score functions
    this.lives = 3;
    this.score = 0;

    this.livesText = this.add.text(16, 16, "❤️ 3", {
      fontSize: "24px",
      color: "#ffffff",
    });

    this.scoreText = this.add.text(16, 48, "Score: 0", {
      fontSize: "24px",
      color: "#ffffff",
    });

    //levels
    this.level = 1;
    this.levelText = this.add
      .text(240, 16, "Level 1", {
        fontSize: "24px",
        color: "#ffff00",
      })
      .setOrigin(0.5, 0);

    this.createTouchControls();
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

    this.obstacles.forEach((obs) => {
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        obs.x,
        obs.y,
      );
      if (dist < 40 && !this.isHit) {
        this.isHit = true;
        this.lives -= 1;
        this.livesText.setText("❤️ " + this.lives);
        this.player.fillColor = 0xff0000;

        this.time.delayedCall(300, () => {
          this.player.fillColor = 0xff00;
          this.currentLane = 0;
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
    this.add.rectangle(240, 320, 480, 640, 0x000000, 0.7);
    this.add
      .text(240, 240, "Game-Over", {
        fontSize: "48px",
        color: "#ff0000",
      })
      .setOrigin(0.5);
    const restartBtn = this.add
      .text(240, 400, "[ Restart ]", {
        fontSize: "28px",
        color: "#00ff88",
      })
      .setOrigin(0.5)
      .setInteractive();
    restartBtn.on("pointerdown", () => {
      this.scene.restart();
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
  }
  //For MOBIlE usage
  createTouchControls() {
    const btnStyle = { fontSize: "28px", color: "#ffffff" };
    const alpha = 0.35;
    const size = 45;
    const dpadX = 240;
    const dpadY = 575;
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
      this.currentLane += 1;
      this.player.y = this.lanePositions[this.currentLane];
      this.canMove = false;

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
      this.currentLane -= 1;
      this.player.y = this.lanePositions[this.currentLane];
      this.canMove = false;

      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }

    if (direction === "left") {
      this.player.x = Math.max(this.minX, this.player.x - this.playerStep);
      this.canMove = false;
      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }

    if (direction === "right") {
      this.player.x = Math.min(this.maxX, this.player.x + this.playerStep);
      this.canMove = false;
      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }
  }
}

//Config for game starting!

const Config = {
  type: Phaser.AUTO,
  width: 480,
  height: 640,
  backgroundColor: "#1a1a2e",
  scene: Gamescene,
};

new Phaser.Game(Config);
