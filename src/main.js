import Phaser from "phaser";

class Gamescene extends Phaser.Scene {
  constructor() {
    super({ key: "Gamescene" });
  }
  preload() {
    
  }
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
    this.cursors = this.input.keyboard.createCursorKeys();

    this.obstacles = [];
    const laneConfigs = [
      { lane: 1, speed: 2, color: 0xe74c3c, count: 3 },
      { lane: 2, speed: -3, color: 0xe67e22, count: 2 },
      { lane: 3, speed: 2.5, color: 0x9b59b6, count: 3 },
      { lane: 4, speed: -2, color: 0x3498db, count: 2 },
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
  }
  update() {
    
    if (!this.canMove) return;

    if (this.cursors.down.isDown && this.currentLane > 0) {
      this.currentLane -= 1;
      this.player.y = this.lanePositions[this.currentLane];
      this.canMove = false;
      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }
    if (this.cursors.up.isDown && this.currentLane < 4) {
      this.currentLane += 1;
      this.player.y = this.lanePositions[this.currentLane];
      this.canMove = false;
      this.time.delayedCall(200, () => {
        this.canMove = true;
      });
    }

    this.obstacles.forEach(obs=>{
      obs.x += obs.speed;

      if (obs.speed > 0 && obs.x > 520) {
    obs.x = -40
  }
  if (obs.speed < 0 && obs.x < -40) {
    obs.x = 520
  }
    })

  this.obstacles.forEach(obs =>{
    const dist = Phaser.Math.Distance.Between(this.player.x , this.player.y , obs.x , obs.y)
    if(dist < 40 && !this.isHit){
      this.isHit = true;
      this.player.fillColor =0xff0000;

      this.time.delayedCall(300,()=>{
        this.player.fillColor = 0xff00;
        this.isHit = false
      })
    }
  })

    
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
