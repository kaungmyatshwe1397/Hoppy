import Phaser from 'phaser'
import { GAME_WIDTH, GAME_HEIGHT } from '../constant.js'

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' })
  }

  create() {
    this.add.text(GAME_WIDTH / 2, 180, '🐸', {
      fontSize: '80px'
    }).setOrigin(0.5)

    this.add.text(GAME_WIDTH / 2, 270, 'HOP!', {
      fontSize: '64px',
      color: '#00ff88',
      fontStyle: 'bold'
    }).setOrigin(0.5)

    this.add.text(GAME_WIDTH / 2, 330, 'Dodge the traffic', {
      fontSize: '20px',
      color: '#aaaaaa'
    }).setOrigin(0.5)

    const startBtn = this.add.text(GAME_WIDTH / 2, 420, '[ TAP TO PLAY ]', {
      fontSize: '28px',
      color: '#ffff00'
    }).setOrigin(0.5).setInteractive()

    this.tweens.add({
      targets: startBtn,
      alpha: 0.2,
      duration: 800,
      yoyo: true,
      repeat: -1
    })

    startBtn.on('pointerdown', () => {
      this.scene.start('GameScene')
    })

    const best = localStorage.getItem('hopBestScore') || 0
    this.add.text(GAME_WIDTH / 2, 500, '🏆 Best: ' + best, {
      fontSize: '22px',
      color: '#ffffff'
    }).setOrigin(0.5)
  }
}
