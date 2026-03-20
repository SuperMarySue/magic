class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
    this.healthBar = null;
    this.manaBar = null;
    this.crystalHealthBar = null;
    this.essenceText = null;
    this.waveText = null;
  }

  create() {
    const { width, height } = this.cameras.main;

    this.createHealthBar(20, 20);
    this.createManaBar(20, 70);
    this.createCrystalHealthBar(width / 2 - 150, 20);
    this.createEssenceDisplay(width - 150, 20);
    this.createWaveDisplay(width - 150, 70);
    this.createSpellBar(width / 2 - 100, height - 80);
    this.setupEventListeners();
  }

  createHealthBar(x, y) {
    const bg = this.add.graphics();
    bg.fillStyle(0x333333, 0.8);
    bg.fillRoundedRect(x, y, 200, 30, 5);

    this.healthBar = this.add.graphics();
    this.healthBar.fillStyle(0xff4444, 1);
    this.healthBar.fillRoundedRect(x + 2, y + 2, 196, 26, 4);

    const heart = this.add.text(x + 5, y + 5, '❤', {
      fontSize: '20px',
      color: '#ff4444'
    });

    this.healthText = this.add.text(x + 100, y + 5, '100/100', {
      fontFamily: 'Arial Black',
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5, 0);
  }

  createManaBar(x, y) {
    const bg = this.add.graphics();
    bg.fillStyle(0x333333, 0.8);
    bg.fillRoundedRect(x, y, 200, 30, 5);

    this.manaBar = this.add.graphics();
    this.manaBar.fillStyle(0x4488ff, 1);
    this.manaBar.fillRoundedRect(x + 2, y + 2, 196, 26, 4);

    const mana = this.add.text(x + 5, y + 5, '💧', {
      fontSize: '20px',
      color: '#4488ff'
    });

    this.manaText = this.add.text(x + 100, y + 5, '100/100', {
      fontFamily: 'Arial Black',
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5, 0);
  }

  createCrystalHealthBar(x, y) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x333333, 0.8);
    bg.fillRoundedRect(0, 0, 300, 40, 5);
    container.add(bg);

    this.crystalHealthBar = this.add.graphics();
    this.crystalHealthBar.fillStyle(0x66ccff, 1);
    this.crystalHealthBar.fillRoundedRect(2, 2, 296, 36, 4);
    container.add(this.crystalHealthBar);

    const crystal = this.add.text(10, 5, '💎', {
      fontSize: '28px'
    });
    container.add(crystal);

    this.crystalHealthText = this.add.text(150, 8, '核心水晶 100/100', {
      fontFamily: 'Arial Black',
      fontSize: '18px',
      color: '#ffffff'
    }).setOrigin(0.5, 0);
    container.add(this.crystalHealthText);
  }

  createEssenceDisplay(x, y) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x333333, 0.8);
    bg.fillRoundedRect(0, 0, 130, 40, 5);
    container.add(bg);

    const icon = this.add.text(10, 5, '✨', {
      fontSize: '28px'
    });
    container.add(icon);

    this.essenceText = this.add.text(50, 8, '0', {
      fontFamily: 'Arial Black',
      fontSize: '24px',
      color: '#00ff88'
    });
    container.add(this.essenceText);

    const label = this.add.text(10, 45, '魔法精华', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#888888'
    });
    container.add(label);
  }

  createWaveDisplay(x, y) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x333333, 0.8);
    bg.fillRoundedRect(0, 0, 130, 40, 5);
    container.add(bg);

    const icon = this.add.text(10, 5, '🌊', {
      fontSize: '28px'
    });
    container.add(icon);

    this.waveText = this.add.text(50, 8, '第 1 波', {
      fontFamily: 'Arial Black',
      fontSize: '18px',
      color: '#ffaa00'
    });
    container.add(this.waveText);

    this.enemiesLeftText = this.add.text(50, 30, '剩余: 0', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#aaaaaa'
    });
    container.add(this.enemiesLeftText);
  }

  createSpellBar(x, y) {
    const container = this.add.container(x, y);

    const spells = [
      { key: 'Q', name: '火球术', color: 0xff6600, icon: '🔥' },
      { key: 'W', name: '护盾', color: 0x4488ff, icon: '🛡️' },
      { key: 'E', name: '闪现', color: 0x667eea, icon: '⚡' }
    ];

    spells.forEach((spell, index) => {
      const spellBg = this.add.graphics();
      spellBg.fillStyle(0x333333, 0.9);
      spellBg.fillRoundedRect(index * 70, 0, 60, 60, 10);
      spellBg.fillStyle(spell.color, 0.3);
      spellBg.fillRoundedRect(index * 70 + 5, 5, 50, 50, 8);
      container.add(spellBg);

      const icon = this.add.text(index * 70 + 15, 10, spell.icon, {
        fontSize: '32px'
      });
      container.add(icon);

      const keyText = this.add.text(index * 70 + 20, 42, spell.key, {
        fontFamily: 'Arial Black',
        fontSize: '14px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
      });
      container.add(keyText);
    });
  }

  setupEventListeners() {
    this.events.on('updateHealth', (health, maxHealth) => {
      this.updateHealthBar(health, maxHealth);
    });

    this.events.on('updateMana', (mana, maxMana) => {
      this.updateManaBar(mana, maxMana);
    });

    this.events.on('updateEssence', (essence) => {
      this.essenceText.setText(essence.toString());
    });

    this.events.on('updateCrystalHealth', (health, maxHealth) => {
      this.updateCrystalHealthBar(health, maxHealth);
    });

    this.events.on('updateWave', (wave, enemiesLeft) => {
      this.waveText.setText(`第 ${wave} 波`);
      this.enemiesLeftText.setText(`剩余: ${enemiesLeft}`);
    });
  }

  updateHealthBar(health, maxHealth) {
    const percentage = health / maxHealth;
    this.healthBar.clear();
    this.healthBar.fillStyle(percentage > 0.3 ? 0xff4444 : 0xff0000, 1);
    this.healthBar.fillRoundedRect(22, 22, 196 * percentage, 26, 4);
    this.healthText.setText(`${Math.ceil(health)}/${maxHealth}`);
  }

  updateManaBar(mana, maxMana) {
    const percentage = mana / maxMana;
    this.manaBar.clear();
    this.manaBar.fillStyle(0x4488ff, 1);
    this.manaBar.fillRoundedRect(22, 72, 196 * percentage, 26, 4);
    this.manaText.setText(`${Math.ceil(mana)}/${maxMana}`);
  }

  updateCrystalHealthBar(health, maxHealth) {
    const percentage = health / maxHealth;
    this.crystalHealthBar.clear();
    this.crystalHealthBar.fillStyle(percentage > 0.3 ? 0x66ccff : 0xff4444, 1);
    this.crystalHealthBar.fillRoundedRect(
      this.cameras.main.width / 2 - 148, 22,
      296 * percentage, 36, 4
    );
    this.crystalHealthText.setText(`核心水晶 ${Math.ceil(health)}/${maxHealth}`);
  }
}

export default UIScene;
