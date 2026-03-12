import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT } from "../constant.js";

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: "MenuScene" });
  }

  create() {
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x1a1a2e,
    );
    //floatting bubbles effect is here..
    for (let i = 0; i < 15; i++) {
      const x = Phaser.Math.Between(0, GAME_WIDTH);
      const y = Phaser.Math.Between(0, GAME_HEIGHT);
      const r = Phaser.Math.Between(4, 12);
      const dot = this.add.circle(x, y, r, 0xffffff, 0.08);

      this.tweens.add({
        targets: dot,
        y: y - Phaser.Math.Between(80, 200),
        alpha: 0,
        duration: Phaser.Math.Between(2500, 5000),
        repeat: -1,
        delay: Phaser.Math.Between(0, 3000),
      });
    }

    const frog = this.add
      .text(GAME_WIDTH / 2, 170, "🐸", {
        fontSize: "72px",
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: frog,
      y: 155,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: "Sine.InOut",
    });
    this.add
      .text(GAME_WIDTH / 2, 270, "HOP!", {
        fontSize: "64px",
        color: "#00ff88",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setShadow(3, 3, "#000000", 6, true, true);
    this.add
      .text(GAME_WIDTH / 2, 330, "Dodge the traffic", {
        fontSize: "20px",
        color: "#aaaaaa",
      })
      .setOrigin(0.5);

    const startBtn = this.add
      .text(GAME_WIDTH / 2, 420, "[ TAP TO PLAY ]", {
        fontSize: "26px",
        color: "#ffff00",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setInteractive();

    this.tweens.add({
      targets: startBtn,
      alpha: 0.2,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    startBtn.on("pointerdown", () => {
      this.scene.start("GameScene");
    });
    const best = localStorage.getItem("bestScore") || 0;
    this.add
      .text(GAME_WIDTH / 2, 500, "🏆 Best: " + best, {
        fontSize: "22px",
        color: "#ffffff",
      })
      .setOrigin(0.5);
  }
}
