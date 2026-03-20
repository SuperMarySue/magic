class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    const bgGradient = this.add.graphics();
    bgGradient.fillStyle(0x0a0a2e, 1);
    bgGradient.fillRect(0, 0, width, height);

    this.add.particles(width / 2, height / 2, {
      x: { min: 0, max: width },
      y: { min: 0, max: height },
      speed: { min: 20, max: 60 },
      angle: { min: 0, max: 360 },
      scale: { start: 0, end: 0.5 },
      alpha: { start: 1, end: 0 },
      tint: [0x667eea, 0x764ba2, 0xf093fb],
      blendMode: 'ADD',
      lifespan: 3000,
      frequency: 100,
      count: 50
    });

    const title = this.add.text(width / 2, height / 3, '永恒守护者', {
      fontFamily: 'Arial Black',
      fontSize: 72,
      color: '#ffffff',
      stroke: '#667eea',
      strokeThickness: 8,
      shadow: {
        offsetX: 4,
        offsetY: 4,
        color: '#000000',
        blur: 8,
        stroke: true,
        fill: true
      }
    }).setOrigin(0.5);

    const subtitle = this.add.text(width / 2, height / 3 + 80, 'ETERNAL GUARDIAN', {
      fontFamily: 'Arial',
      fontSize: 24,
      color: '#a0a0ff',
      letterSpacing: 8
    }).setOrigin(0.5);

    const buttonStyle = {
      fontFamily: 'Arial Black',
      fontSize: 28,
      color: '#ffffff',
      stroke: '#333333',
      strokeThickness: 4
    };

    const startButton = this.createButton(width / 2, height / 2 + 50, '开始游戏', buttonStyle, () => {
      this.scene.start('GameScene');
      this.scene.launch('UIScene');
    });

    const difficultyButton = this.createButton(width / 2, height / 2 + 110, '选择难度', buttonStyle, () => {
      this.showDifficultyMenu();
    });

    const settingsButton = this.createButton(width / 2, height / 2 + 170, '游戏设置', buttonStyle, () => {
      console.log('Settings clicked');
    });

    const controls = this.add.text(width / 2, height - 80, 
      'WASD/方向键:移动 | 鼠标左键:攻击 | 鼠标右键:护盾 | Shift:闪现 | E:交互', {
      fontFamily: 'Arial',
      fontSize: 14,
      color: '#888888'
    }).setOrigin(0.5);
  }

  createButton(x, y, text, style, callback) {
    const buttonContainer = this.add.container(x, y);
    
    const button = this.add.text(0, 0, text, style).setOrigin(0.5);
    buttonContainer.add(button);
    
    const bounds = button.getBounds();
    const buttonWidth = bounds.width + 60;
    const buttonHeight = bounds.height + 20;
    
    const bg = this.add.graphics();
    bg.fillStyle(0x667eea, 0.8);
    bg.fillRoundedRect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight, 10);
    buttonContainer.add(bg);
    
    const hitArea = this.add.rectangle(0, 0, buttonWidth, buttonHeight, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    buttonContainer.add(hitArea);

    hitArea.on('pointerover', () => {
      bg.clear();
      bg.fillStyle(0x764ba2, 1);
      bg.fillRoundedRect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight, 10);
      button.setScale(1.05);
    });

    hitArea.on('pointerout', () => {
      bg.clear();
      bg.fillStyle(0x667eea, 0.8);
      bg.fillRoundedRect(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight, 10);
      button.setScale(1);
    });

    hitArea.on('pointerdown', callback);

    return buttonContainer;
  }

  showDifficultyMenu() {
    console.log('Difficulty menu');
  }
}

export default MenuScene;
