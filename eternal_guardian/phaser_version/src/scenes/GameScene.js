/**
 * 游戏主场景
 */
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }
    
    create() {
        // 初始化系统
        this.gameState = new GameStateManager();
        this.regionManager = new RegionManager();
        this.waveManager = new WaveManager();
        this.upgradeManager = new UpgradeManager();
        this.particleSystem = new ParticleSystem(this);
        
        // 游戏对象组
        this.enemies = [];
        this.spells = [];
        this.essences = [];
        this.obstacles = [];
        
        // 统计
        this.startTime = this.time.now;
        this.totalKills = 0;
        
        // 初始化游戏
        this.initGame();
        
        // 设置相机
        this.cameras.main.setBounds(0, 0, this.regionManager.getCurrentRegion().width, 
                                   this.regionManager.getCurrentRegion().height);
        this.cameras.main.startFollow(this.mage, true, 0.1, 0.1);
        
        // 输入
        this.keys = this.input.keyboard.addKeys({
            'W': Phaser.Input.Keyboard.KeyCodes.W,
            'S': Phaser.Input.Keyboard.KeyCodes.S,
            'A': Phaser.Input.Keyboard.KeyCodes.A,
            'D': Phaser.Input.Keyboard.KeyCodes.D,
            'UP': Phaser.Input.Keyboard.KeyCodes.UP,
            'DOWN': Phaser.Input.Keyboard.KeyCodes.DOWN,
            'LEFT': Phaser.Input.Keyboard.KeyCodes.LEFT,
            'RIGHT': Phaser.Input.Keyboard.KeyCodes.RIGHT,
            'SHIFT': Phaser.Input.Keyboard.KeyCodes.SHIFT,
            'E': Phaser.Input.Keyboard.KeyCodes.E,
            'ESC': Phaser.Input.Keyboard.KeyCodes.ESC,
            'ONE': Phaser.Input.Keyboard.KeyCodes.ONE,
            'TWO': Phaser.Input.Keyboard.KeyCodes.TWO,
            'THREE': Phaser.Input.Keyboard.KeyCodes.THREE,
            'R': Phaser.Input.Keyboard.KeyCodes.R
        });
        
        // 鼠标输入
        this.input.on('pointerdown', (pointer) => {
            if (this.gameState.isState(this.gameState.states.PLAYING)) {
                if (pointer.leftButtonDown()) {
                    this.castSpell(pointer.worldX, pointer.worldY);
                }
            }
        });
        
        // 键盘事件
        this.input.keyboard.on('keydown-ESC', () => {
            if (this.gameState.isState(this.gameState.states.PLAYING)) {
                this.gameState.changeState(this.gameState.states.PAUSED);
                this.scene.launch('UIScene', { gameScene: this });
            } else if (this.gameState.isState(this.gameState.states.PAUSED)) {
                this.gameState.changeState(this.gameState.states.PLAYING);
                this.scene.stop('UIScene');
            }
        });
        
        this.input.keyboard.on('keydown-ONE', () => this.mage.switchSpell('fireball'));
        this.input.keyboard.on('keydown-TWO', () => this.mage.switchSpell('iceSpike'));
        this.input.keyboard.on('keydown-THREE', () => this.mage.switchSpell('arcaneMissile'));
        this.input.keyboard.on('keydown-R', () => {
            if (this.gameState.isState(this.gameState.states.GAME_OVER)) {
                this.restartGame();
            }
        });
        
        // 开始游戏
        this.gameState.changeState(this.gameState.states.PLAYING);
        this.waveManager.start();
        
        // 启动UI场景
        this.scene.launch('UIScene', { gameScene: this });
    }
    
    initGame() {
        const region = this.regionManager.getCurrentRegion();
        
        // 创建法师
        this.mage = new Mage(this, region.width / 2, region.height / 2);
        
        // 创建水晶
        this.crystal = new Crystal(this, region.width / 2, region.height / 2 - 200);
        
        // 生成障碍物
        this.generateObstacles();
        
        // 应用升级
        this.upgradeManager.applyUpgrades(this.mage);
        
        // 设置天气
        this.weatherSystem = new WeatherSystem(this, region.weather);
    }
    
    generateObstacles() {
        const region = this.regionManager.getCurrentRegion();
        this.obstacles = [];
        
        // 创建障碍物图形
        const graphics = this.add.graphics();
        graphics.fillStyle(region.obstacleColor, 1);
        
        for (let i = 0; i < 20; i++) {
            const x = Phaser.Math.Between(100, region.width - 100);
            const y = Phaser.Math.Between(100, region.height - 100);
            const width = Phaser.Math.Between(50, 150);
            const height = Phaser.Math.Between(50, 150);
            
            const distToMage = Phaser.Math.Distance.Between(x, y, this.mage.x, this.mage.y);
            const distToCrystal = Phaser.Math.Distance.Between(x, y, this.crystal.x, this.crystal.y);
            
            if (distToMage > 200 && distToCrystal > 200) {
                const obstacle = this.add.rectangle(x + width / 2, y + height / 2, width, height, region.obstacleColor);
                this.physics.add.existing(obstacle, true);
                this.obstacles.push(obstacle);
            }
        }
        
        graphics.destroy();
    }
    
    update(time, delta) {
        if (this.gameState.isState(this.gameState.states.PLAYING)) {
            this.updateGame(delta);
        }
        
        // 始终更新粒子和天气
        this.particleSystem.update(delta);
        this.particleSystem.draw(this.cameras.main.scrollX, this.cameras.main.scrollY);
        
        if (this.weatherSystem) {
            this.weatherSystem.update(delta, this.scale.width, this.scale.height,
                                    this.cameras.main.scrollX, this.cameras.main.scrollY);
            this.weatherSystem.draw(this.cameras.main.scrollX, this.cameras.main.scrollY);
        }
    }
    
    updateGame(delta) {
        // 获取输入
        const mousePos = {
            x: this.input.activePointer.worldX,
            y: this.input.activePointer.worldY
        };
        const mouseButtons = {
            left: this.input.activePointer.leftButtonDown(),
            right: this.input.activePointer.rightButtonDown()
        };
        
        // 更新法师
        this.mage.update(delta, this.keys, mousePos, mouseButtons);
        
        // 碰撞检测 - 法师与障碍物
        for (const obstacle of this.obstacles) {
            this.physics.collide(this.mage, obstacle);
        }
        
        // 更新水晶
        this.crystal.update(delta);
        
        // 更新敌人
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(delta, this.mage, this.crystal, this.obstacles);
            
            // 碰撞检测
            for (const obstacle of this.obstacles) {
                this.physics.collide(enemy, obstacle);
            }
            
            // 与法师碰撞
            if (enemy.active && enemy.alive) {
                const dist = Phaser.Math.Distance.Between(
                    enemy.x, enemy.y, this.mage.x, this.mage.y
                );
                if (dist < enemy.config.size + GameConfig.mage.size) {
                    if (!this.mage.invincible) {
                        const knockbackX = (this.mage.x - enemy.x) / 10;
                        const knockbackY = (this.mage.y - enemy.y) / 10;
                        this.mage.takeDamage(enemy.damage, knockbackX, knockbackY);
                    }
                }
            }
            
            // 与水晶碰撞
            if (enemy.active && enemy.alive) {
                const dist = Phaser.Math.Distance.Between(
                    enemy.x, enemy.y, this.crystal.x, this.crystal.y
                );
                if (dist < enemy.config.size + this.crystal.size) {
                    if (enemy.attackTimer <= 0) {
                        this.crystal.takeDamage(enemy.damage);
                        enemy.attackTimer = enemy.config.attackCooldown;
                    }
                }
            }
            
            // 移除死亡的敌人
            if (!enemy.active || !enemy.alive) {
                if (enemy.alive === false) {
                    this.totalKills++;
                    this.regionManager.defeatEnemy();
                }
                this.enemies.splice(i, 1);
            }
        }
        
        // 更新法术
        for (let i = this.spells.length - 1; i >= 0; i--) {
            const spell = this.spells[i];
            spell.update(delta, this.enemies);
            
            // 碰撞检测
            for (const enemy of this.enemies) {
                if (enemy.active && enemy.alive) {
                    const dist = Phaser.Math.Distance.Between(
                        spell.x, spell.y, enemy.x, enemy.y
                    );
                    if (dist < spell.config.size + enemy.config.size) {
                        enemy.takeDamage(spell.damage, spell.spellType);
                        spell.hit();
                        break;
                    }
                }
            }
            
            if (!spell.active || !spell.alive) {
                this.spells.splice(i, 1);
            }
        }
        
        // 更新魔法精华
        for (let i = this.essences.length - 1; i >= 0; i--) {
            const essence = this.essences[i];
            const alive = essence.update(delta, this.mage);
            
            // 收集
            const dist = Phaser.Math.Distance.Between(
                essence.x, essence.y, this.mage.x, this.mage.y
            );
            if (dist < 20) {
                const amount = essence.collect();
                this.mage.collectEssence(amount);
            }
            
            if (!alive || !essence.active) {
                this.essences.splice(i, 1);
            }
        }
        
        // 更新波次
        this.waveManager.update(delta, () => this.spawnEnemy());
        
        // 检查游戏结束
        if (this.crystal.health <= 0) {
            this.gameState.changeState(this.gameState.states.GAME_OVER, {
                survivalTime: (this.time.now - this.startTime) / 1000,
                kills: this.totalKills
            });
        }
        
        // 检查区域完成
        if (this.regionManager.isRegionCleared()) {
            if (this.regionManager.canAdvance()) {
                this.advanceRegion();
            } else {
                this.gameState.changeState(this.gameState.states.VICTORY, {
                    time: (this.time.now - this.startTime) / 1000,
                    kills: this.totalKills
                });
            }
        }
    }
    
    castSpell(targetX, targetY) {
        const spell = this.mage.castSpell(targetX, targetY);
        if (spell) {
            this.spells.push(spell);
        }
    }
    
    spawnEnemy() {
        const region = this.regionManager.getCurrentRegion();
        
        // 在玩家周围生成
        const angle = Math.random() * Math.PI * 2;
        const distance = Phaser.Math.Between(400, 600);
        const x = this.mage.x + Math.cos(angle) * distance;
        const y = this.mage.y + Math.sin(angle) * distance;
        
        // 确保在地图内
        const spawnX = Phaser.Math.Clamp(x, 50, region.width - 50);
        const spawnY = Phaser.Math.Clamp(y, 50, region.height - 50);
        
        // 选择敌人类型
        let enemyType = 'shadowBat';
        if (this.regionManager.currentRegion === 'mountain') {
            enemyType = Math.random() < 0.5 ? 'shadowBat' : 'cursedGolem';
        } else if (this.regionManager.currentRegion === 'swamp') {
            const roll = Math.random();
            if (roll < 0.5) enemyType = 'shadowBat';
            else if (roll < 0.8) enemyType = 'cursedGolem';
            else enemyType = 'elementalLord';
        }
        
        const enemy = new Enemy(this, spawnX, spawnY, enemyType);
        this.enemies.push(enemy);
    }
    
    advanceRegion() {
        this.regionManager.advanceRegion();
        
        // 清理当前区域
        this.enemies.forEach(e => e.destroy());
        this.enemies = [];
        this.spells.forEach(s => s.destroy());
        this.spells = [];
        this.essences.forEach(e => e.destroy());
        this.essences = [];
        this.obstacles.forEach(o => o.destroy());
        
        // 重新初始化
        const region = this.regionManager.getCurrentRegion();
        this.mage.x = region.width / 2;
        this.mage.y = region.height / 2;
        this.crystal.x = region.width / 2;
        this.crystal.y = region.height / 2 - 200;
        this.crystal.health = this.crystal.maxHealth;
        
        this.generateObstacles();
        this.weatherSystem.setWeather(region.weather);
        
        // 更新相机边界
        this.cameras.main.setBounds(0, 0, region.width, region.height);
    }
    
    restartGame() {
        this.scene.restart();
    }
}
