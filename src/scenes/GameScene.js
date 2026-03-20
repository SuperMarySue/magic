class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.player = null;
    this.enemies = null;
    this.projectiles = null;
    this.essences = null;
    this.crystal = null;
    this.cursors = null;
    this.shiftKey = null;
    this.eKey = null;
    this.dashCooldown = 0;
    this.shieldActive = false;
    this.shield = null;
    this.currentArea = '宁静森林';
    this.enemiesKilled = 0;
    this.waveTimer = 0;
    this.currentWave = 1;
  }

  create() {
    const { width, height } = this.cameras.main;

    this.createBackground(width, height);
    this.createCrystal(width, height);
    this.createPlayer(width, height);
    this.createEnemyGroups();
    this.createUIEvents();
    this.createControls();
    this.createCollisions();
    this.spawnWave();
  }

  createBackground(width, height) {
    const bg = this.add.graphics();
    bg.fillStyle(0x1a3a1a, 1);
    bg.fillRect(0, 0, width, height);

    for (let i = 0; i < 50; i++) {
      const tree = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        Phaser.Math.Between(20, 50),
        0x2a4a2a
      );
      tree.setAlpha(0.5);
    }

    this.add.particles(width / 2, height / 2, {
      x: { min: 0, max: width },
      y: { min: 0, max: height },
      speed: { min: 5, max: 15 },
      angle: { min: 0, max: 360 },
      scale: { start: 0, end: 0.3 },
      alpha: { start: 0.5, end: 0 },
      tint: 0x88ff88,
      blendMode: 'ADD',
      lifespan: 4000,
      frequency: 500,
      count: 20
    });
  }

  createCrystal(width, height) {
    this.crystal = this.add.circle(width / 2, height / 2, 40, 0x66ccff);
    this.crystal.setStrokeStyle(4, 0xffffff);
    this.crystal.maxHealth = 100;
    this.crystal.health = 100;

    this.add.particles(this.crystal.x, this.crystal.y, {
      speed: { min: 20, max: 40 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0x66ccff, 0x99eeff],
      blendMode: 'ADD',
      lifespan: 1000,
      frequency: 200,
      count: 5
    });
  }

  createPlayer(width, height) {
    this.player = this.add.circle(width / 2, height / 2 + 150, 20, 0x667eea);
    this.physics.add.existing(this.player);
    this.player.body.setCircle(20);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setDrag(800);
    this.player.body.setMaxVelocity(400);

    const innerCircle = this.add.circle(0, -5, 8, 0xffffff);
    this.player.add(innerCircle);

    this.player.maxHealth = 100;
    this.player.health = 100;
    this.player.maxMana = 100;
    this.player.mana = 100;
    this.player.essence = 0;
    this.player.invincible = false;

    this.shield = this.add.circle(this.player.x, this.player.y, 35, 0x4488ff, 0.3);
    this.shield.setStrokeStyle(3, 0x88ccff);
    this.shield.setVisible(false);

    this.events.emit('updateHealth', this.player.health, this.player.maxHealth);
    this.events.emit('updateMana', this.player.mana, this.player.maxMana);
    this.events.emit('updateEssence', this.player.essence);
    this.events.emit('updateCrystalHealth', this.crystal.health, this.crystal.maxHealth);
  }

  createEnemyGroups() {
    this.enemies = this.physics.add.group();
    this.projectiles = this.physics.add.group();
    this.essences = this.physics.add.group();
  }

  createControls() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
    };
    this.shiftKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', (pointer) => {
      if (pointer.leftButtonDown()) {
        this.shootFireball(pointer);
      } else if (pointer.rightButtonDown()) {
        this.activateShield();
      }
    });

    this.input.on('pointerup', (pointer) => {
      if (!pointer.rightButtonDown()) {
        this.deactivateShield();
      }
    });
  }

  createCollisions() {
    this.physics.add.overlap(this.projectiles, this.enemies, this.hitEnemy, null, this);
    this.physics.add.overlap(this.player, this.enemies, this.playerHit, null, this);
    this.physics.add.overlap(this.player, this.essences, this.collectEssence, null, this);
    this.physics.add.overlap(this.enemies, this.crystal, this.crystalHit, null, this);
  }

  createUIEvents() {
    this.events.on('updateHealth', (health, maxHealth) => {
      this.scene.get('UIScene').events.emit('updateHealth', health, maxHealth);
    });
    this.events.on('updateMana', (mana, maxMana) => {
      this.scene.get('UIScene').events.emit('updateMana', mana, maxMana);
    });
    this.events.on('updateEssence', (essence) => {
      this.scene.get('UIScene').events.emit('updateEssence', essence);
    });
    this.events.on('updateCrystalHealth', (health, maxHealth) => {
      this.scene.get('UIScene').events.emit('updateCrystalHealth', health, maxHealth);
    });
    this.events.on('updateWave', (wave, enemiesLeft) => {
      this.scene.get('UIScene').events.emit('updateWave', wave, enemiesLeft);
    });
  }

  shootFireball(pointer) {
    if (this.player.mana < 10) return;

    const angle = Phaser.Math.Angle.Between(
      this.player.x, this.player.y,
      pointer.worldX, pointer.worldY
    );

    const fireball = this.add.circle(this.player.x, this.player.y, 10, 0xff6600);
    this.physics.add.existing(fireball);
    fireball.body.setCircle(10);
    fireball.body.setVelocity(
      Math.cos(angle) * 600,
      Math.sin(angle) * 600
    );
    fireball.damage = 25;
    fireball.body.setCollideWorldBounds(true);
    fireball.body.onWorldBounds = true;
    fireball.body.world.on('worldbounds', (body) => {
      if (body.gameObject === fireball) {
        fireball.destroy();
      }
    });

    const innerCircle = this.add.circle(0, 0, 5, 0xffcc00);
    fireball.add(innerCircle);

    this.add.particles(fireball.x, fireball.y, {
      speed: 50,
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xff6600, 0xffcc00],
      blendMode: 'ADD',
      lifespan: 300,
      follow: fireball,
      frequency: 50,
      count: 3
    });

    this.projectiles.add(fireball);
    this.player.mana -= 10;
    this.events.emit('updateMana', this.player.mana, this.player.maxMana);

    this.time.delayedCall(2000, () => {
      if (fireball.scene) {
        fireball.destroy();
      }
    });
  }

  activateShield() {
    if (this.player.mana < 5) return;
    this.shieldActive = true;
    this.shield.setVisible(true);
  }

  deactivateShield() {
    this.shieldActive = false;
    this.shield.setVisible(false);
  }

  hitEnemy(projectile, enemy) {
    enemy.health -= projectile.damage;
    projectile.destroy();

    this.add.particles(enemy.x, enemy.y, {
      speed: { min: 50, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: enemy.tintTopLeft,
      blendMode: 'ADD',
      lifespan: 300,
      count: 10
    });

    if (enemy.health <= 0) {
      this.spawnEssence(enemy.x, enemy.y, enemy.essenceValue);
      enemy.destroy();
      this.enemiesKilled++;
      this.events.emit('updateWave', this.currentWave, this.enemies.getChildren().length);
    }
  }

  playerHit(player, enemy) {
    if (player.invincible) return;

    let damage = enemy.damage;
    if (this.shieldActive) {
      damage = Math.floor(damage * 0.3);
      player.mana -= 15;
      this.events.emit('updateMana', player.mana, player.maxMana);
    }

    player.health -= damage;
    this.events.emit('updateHealth', player.health, player.maxHealth);

    player.invincible = true;
    player.fillColor = 0xff4444;

    const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, player.x, player.y);
    player.body.setVelocity(Math.cos(angle) * 300, Math.sin(angle) * 300);

    this.time.delayedCall(500, () => {
      player.invincible = false;
      player.fillColor = 0x667eea;
    });

    if (player.health <= 0) {
      this.gameOver();
    }
  }

  crystalHit(crystal, enemy) {
    crystal.health -= enemy.damage;
    this.events.emit('updateCrystalHealth', crystal.health, crystal.maxHealth);

    enemy.destroy();

    if (crystal.health <= 0) {
      this.gameOver();
    }
  }

  collectEssence(player, essence) {
    player.essence += essence.value;
    this.events.emit('updateEssence', player.essence);
    essence.destroy();
  }

  spawnEssence(x, y, value) {
    for (let i = 0; i < value; i++) {
      const essence = this.add.circle(
        x + Phaser.Math.Between(-20, 20),
        y + Phaser.Math.Between(-20, 20),
        5,
        0x00ff88
      );
      this.physics.add.existing(essence);
      essence.body.setCircle(5);
      essence.value = 1;

      this.essences.add(essence);

      this.time.delayedCall(10000, () => essence.destroy());
    }
  }

  spawnWave() {
    const enemyCount = 3 + this.currentWave * 2;
    const { width, height } = this.cameras.main;

    for (let i = 0; i < enemyCount; i++) {
      this.time.delayedCall(i * 500, () => {
        this.spawnEnemy(width, height);
      });
    }

    this.events.emit('updateWave', this.currentWave, enemyCount);
  }

  spawnEnemy(width, height) {
    const side = Phaser.Math.Between(0, 3);
    let x, y;

    switch (side) {
      case 0: x = Phaser.Math.Between(0, width); y = -50; break;
      case 1: x = width + 50; y = Phaser.Math.Between(0, height); break;
      case 2: x = Phaser.Math.Between(0, width); y = height + 50; break;
      case 3: x = -50; y = Phaser.Math.Between(0, height); break;
    }

    const enemyType = Phaser.Math.Between(0, 2);
    let enemy;

    if (enemyType === 0) {
      enemy = this.createShadowBat(x, y);
    } else if (enemyType === 1) {
      enemy = this.createCursedGolem(x, y);
    } else {
      enemy = this.createShadowBat(x, y);
    }

    this.enemies.add(enemy);
  }

  createShadowBat(x, y) {
    const enemy = this.add.circle(x, y, 15, 0x8844aa);
    this.physics.add.existing(enemy);
    enemy.body.setCircle(15);
    enemy.health = 30;
    enemy.damage = 10;
    enemy.speed = 150;
    enemy.essenceValue = 2;
    enemy.state = 'wander';
    enemy.stateTimer = 0;

    const eye1 = this.add.circle(-5, -3, 3, 0xff0000);
    const eye2 = this.add.circle(5, -3, 3, 0xff0000);
    enemy.add(eye1);
    enemy.add(eye2);

    return enemy;
  }

  createCursedGolem(x, y) {
    const enemy = this.add.circle(x, y, 25, 0x666666);
    this.physics.add.existing(enemy);
    enemy.body.setCircle(25);
    enemy.health = 80;
    enemy.damage = 20;
    enemy.speed = 60;
    enemy.essenceValue = 5;
    enemy.state = 'wander';
    enemy.stateTimer = 0;

    const eye1 = this.add.circle(-8, -5, 5, 0x00ff00);
    const eye2 = this.add.circle(8, -5, 5, 0x00ff00);
    enemy.add(eye1);
    enemy.add(eye2);

    return enemy;
  }

  update(time, delta) {
    this.updatePlayerMovement(delta);
    this.updateEnemies(delta);
    this.updateShield();
    this.updateManaRegen(delta);

    if (this.dashCooldown > 0) {
      this.dashCooldown -= delta;
    }

    if (this.enemies.getChildren().length === 0) {
      this.waveTimer += delta;
      if (this.waveTimer > 3000) {
        this.currentWave++;
        this.waveTimer = 0;
        this.spawnWave();
      }
    }
  }

  updatePlayerMovement(delta) {
    const speed = 300;
    let moveX = 0;
    let moveY = 0;

    if (this.cursors.left.isDown || this.wasd.left.isDown) moveX -= 1;
    if (this.cursors.right.isDown || this.wasd.right.isDown) moveX += 1;
    if (this.cursors.up.isDown || this.wasd.up.isDown) moveY -= 1;
    if (this.cursors.down.isDown || this.wasd.down.isDown) moveY += 1;

    if (moveX !== 0 && moveY !== 0) {
      const len = Math.sqrt(moveX * moveX + moveY * moveY);
      moveX /= len;
      moveY /= len;
    }

    this.player.body.setAcceleration(moveX * speed, moveY * speed);

    if (this.shiftKey.isDown && this.dashCooldown <= 0 && this.player.mana >= 20) {
      this.performDash(moveX, moveY);
    }
  }

  performDash(dirX, dirY) {
    if (dirX === 0 && dirY === 0) {
      dirX = 1;
    }

    this.player.body.setVelocity(dirX * 800, dirY * 800);
    this.player.mana -= 20;
    this.dashCooldown = 1000;
    this.player.invincible = true;

    this.add.particles(this.player.x, this.player.y, {
      speed: { min: 50, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: 0x667eea,
      blendMode: 'ADD',
      lifespan: 300,
      count: 15
    });

    this.time.delayedCall(150, () => {
      this.player.invincible = false;
    });

    this.events.emit('updateMana', this.player.mana, this.player.maxMana);
  }

  updateEnemies(delta) {
    this.enemies.getChildren().forEach(enemy => {
      const distToPlayer = Phaser.Math.Distance.Between(
        enemy.x, enemy.y, this.player.x, this.player.y
      );
      const distToCrystal = Phaser.Math.Distance.Between(
        enemy.x, enemy.y, this.crystal.x, this.crystal.y
      );

      enemy.stateTimer += delta;

      if (distToPlayer < 200) {
        enemy.state = 'chase';
      } else if (distToCrystal < 100) {
        enemy.state = 'attack';
      } else {
        enemy.state = 'wander';
      }

      let targetX, targetY;

      switch (enemy.state) {
        case 'wander':
          targetX = this.crystal.x;
          targetY = this.crystal.y;
          break;
        case 'chase':
          targetX = this.player.x;
          targetY = this.player.y;
          break;
        case 'attack':
          targetX = this.crystal.x;
          targetY = this.crystal.y;
          break;
      }

      const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, targetX, targetY);
      enemy.body.setVelocity(
        Math.cos(angle) * enemy.speed,
        Math.sin(angle) * enemy.speed
      );
    });
  }

  updateShield() {
    if (this.shieldActive) {
      this.shield.setPosition(this.player.x, this.player.y);
      this.shield.rotation += 0.05;

      if (this.player.mana > 0) {
        this.player.mana -= 0.1;
        this.events.emit('updateMana', this.player.mana, this.player.maxMana);
      } else {
        this.deactivateShield();
      }
    }
  }

  updateManaRegen(delta) {
    if (this.player.mana < this.player.maxMana) {
      this.player.mana += 0.05;
      if (this.player.mana > this.player.maxMana) {
        this.player.mana = this.player.maxMana;
      }
      this.events.emit('updateMana', this.player.mana, this.player.maxMana);
    }
  }

  gameOver() {
    this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, '游戏结束', {
      fontFamily: 'Arial Black',
      fontSize: 64,
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2 + 80, 
      `击杀数: ${this.enemiesKilled} | 波次: ${this.currentWave}`, {
      fontFamily: 'Arial',
      fontSize: 24,
      color: '#ffffff'
    }).setOrigin(0.5);

    this.physics.pause();
  }
}

export default GameScene;
