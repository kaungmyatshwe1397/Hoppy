import Phaser from "phaser";
import { GAME_HEIGHT,GAME_WIDTH } from "./constant";
import { MenuScene } from "./scenes/menuScene";
import { GameScene } from "./scenes/gameScene";

//Config for game starting!

const Config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent: "game",
  },
  scene: [MenuScene, GameScene]
}
new Phaser.Game(Config);
