class Area {
    constructor(scene, areaId) {
        this.scene = scene;
        this.areaId = areaId;
        this.data = CONFIG.AREAS[areaId];
        this.name = this.data.name;
        this.bgColor = this.data.bgColor;
        this.enemyTypes = this.data.enemyTypes;
        this.bossType = this.data.boss;
        
        this.enemies = [];
        this.boss = null;
        
        this.waveNumber = 0;
        this.enemiesKilled = 0;
        this.totalEnemiesToSpawn = 30;
        this.enemiesSpawned = 0;
        
        this.spawnTimer = 0;
        this.waveTimer = CONFIG.WAVE_INTERVAL;
        this.bossSpawned = false;
        this.areaCleared = false;
        
        this.invasionProgress = 0;
        this.nextWaveCountdown = CONFIG.WAVE_INTERVAL;
        
        this.environmentParticles = [];
        this._initEnvironment();
    }
    
    _initEnvironment() {
        for (let i = 0; i < 50; i++) {
            this.environmentParticles.push({
                x: Math.random() * CONFIG.SCREEN_WIDTH,
                y: Math.random() * CONFIG.SCREEN_HEIGHT,
                speed: 0.5 + Math.random() * 1.5,
                size: 1 + Math.floor(Math.random() * 3),
                alpha: 50 + Math.floor(Math.random() * 100)
            });
        }
    }
    
    spawnEnemy(player, crystal) {
        if (this.enemiesSpawned >= this.totalEnemiesToSpawn) return;
        
        const enemyType = this.enemyTypes[Math.floor(Math.random() * this.enemyTypes.length)];
        
        let x, y;
        const side = Math.floor(Math.random() * 4);
        switch (side) {
            case 0:
                x = Math.random() * CONFIG.SCREEN_WIDTH;
                y = -50;
                break;
            case 1:
                x = CONFIG.SCREEN_WIDTH + 50;
                y = Math.random() * CONFIG.SCREEN_HEIGHT;
                break;
            case 2:
                x = Math.random() * CONFIG.SCREEN_WIDTH;
                y = CONFIG.SCREEN_HEIGHT + 50;
                break;
            default:
                x = -50;
                y = Math.random() * CONFIG.SCREEN_HEIGHT;
        }
        
        const enemy = new Enemy(this.scene, x, y, enemyType);
        
        if (Math.random() < 0.5) {
            enemy.setTarget(player);
        } else {
            enemy.setTarget(crystal);
        }
        
        this.enemies.push(enemy);
        this.enemiesSpawned++;
    }
    
    spawnBoss(player) {
        if (this.bossSpawned) return;
        
        this.boss = new Boss(this.scene, CONFIG.SCREEN_WIDTH / 2, 100, this.bossType);
        this.boss.setTarget(player);
        this.bossSpawned = true;
    }
    
    update(dt, player, crystal) {
        this.spawnTimer += dt;
        this.nextWaveCountdown -= dt;
        
        if (this.spawnTimer >= CONFIG.ENEMY_SPAWN_INTERVAL) {
            this.spawnTimer = 0;
            if (!this.bossSpawned) {
                this.spawnEnemy(player, crystal);
            }
        }
        
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(dt);
            
            if (!enemy.active) {
                player.addEssence(enemy.essenceDrop);
                player.restoreMana(CONFIG.PLAYER.MANA_REGEN_ON_HIT);
                this.enemies.splice(i, 1);
                this.enemiesKilled++;
            }
        }
        
        if (this.boss) {
            this.boss.update(dt);
            
            for (let i = this.boss.minions.length - 1; i >= 0; i--) {
                const minion = this.boss.minions[i];
                if (!minion.active) {
                    player.addEssence(minion.essenceDrop);
                    this.boss.minions.splice(i, 1);
                }
            }
            
            if (!this.boss.active) {
                player.addEssence(this.boss.essenceDrop);
                this.areaCleared = true;
            }
        }
        
        if (this.enemiesSpawned >= this.totalEnemiesToSpawn && this.enemies.length === 0) {
            if (!this.bossSpawned) {
                this.spawnBoss(player);
            }
        }
        
        this.invasionProgress = 1 - (this.enemies.length / Math.max(1, this.totalEnemiesToSpawn));
        
        for (const particle of this.environmentParticles) {
            particle.y += particle.speed;
            if (particle.y > CONFIG.SCREEN_HEIGHT) {
                particle.y = 0;
                particle.x = Math.random() * CONFIG.SCREEN_WIDTH;
            }
        }
    }
    
    checkCollisions(player, crystal) {
        for (let i = player.projectiles.length - 1; i >= 0; i--) {
            const projectile = player.projectiles[i];
            if (!projectile.active) continue;
            
            for (const enemy of this.enemies) {
                if (projectile.collidesWith(enemy)) {
                    const isIce = player.currentSpell === 'ice_shard';
                    enemy.takeDamage(projectile.damage, isIce);
                    projectile.active = false;
                    break;
                }
            }
            
            if (this.boss && projectile.active && projectile.collidesWith(this.boss)) {
                const isIce = player.currentSpell === 'ice_shard';
                this.boss.takeDamage(projectile.damage, isIce);
                projectile.active = false;
            }
        }
        
        for (const enemy of this.enemies) {
            if (enemy.collidesWith(player)) {
                player.takeDamage(enemy.damage);
            }
            
            if (enemy.collidesWith(crystal)) {
                crystal.takeDamage(enemy.damage);
                enemy.takeDamage(50);
            }
        }
        
        if (this.boss) {
            for (const minion of this.boss.minions) {
                if (minion.collidesWith(player)) {
                    player.takeDamage(minion.damage);
                }
            }
            
            if (this.boss.collidesWith(player)) {
                player.takeDamage(this.boss.damage);
            }
            if (this.boss.collidesWith(crystal)) {
                crystal.takeDamage(this.boss.damage);
            }
        }
    }
    
    drawBackground(graphics) {
        graphics.fillStyle(this.bgColor, 1);
        graphics.fillRect(0, 0, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        
        graphics.fillStyle(0xffffff, 0.3);
        for (const particle of this.environmentParticles) {
            graphics.fillCircle(particle.x, particle.y, particle.size);
        }
    }
    
    drawUI(scene) {
        const barWidth = 20;
        const barHeight = 200;
        const x = CONFIG.SCREEN_WIDTH - 40;
        const y = CONFIG.SCREEN_HEIGHT / 2 - barHeight / 2;
        
        const graphics = scene.add.graphics();
        graphics.fillStyle(0x28143c, 1);
        graphics.fillRoundedRect(x - 2, y - 2, barWidth + 4, barHeight + 4, 3);
        graphics.fillStyle(0x141e3c, 1);
        graphics.fillRoundedRect(x, y, barWidth, barHeight, 2);
        graphics.fillStyle(CONFIG.COLORS.orange, 1);
        graphics.fillRoundedRect(x, y + barHeight * (1 - this.invasionProgress), 
                                 barWidth, barHeight * this.invasionProgress, 2);
        graphics.lineStyle(2, 0xffffff, 1);
        graphics.strokeRoundedRect(x, y, barWidth, barHeight, 2);
        
        const progressText = scene.add.text(x, y - 20, 
            `${Math.floor(this.invasionProgress * 100)}%`, {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        const waveText = scene.add.text(x, y + barHeight + 10, 
            `波次: ${this.waveNumber}`, {
            fontSize: '12px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        const countdown = Math.max(0, this.nextWaveCountdown / 1000);
        const timeText = scene.add.text(x, y + barHeight + 30, 
            `${countdown.toFixed(1)}s`, {
            fontSize: '12px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        const areaName = scene.add.text(CONFIG.SCREEN_WIDTH - 200, 100, 
            `区域: ${this.name}`, {
            fontSize: '18px',
            fill: '#ffffff'
        });
        
        return { graphics, progressText, waveText, timeText, areaName };
    }
    
    isCleared() {
        return this.areaCleared;
    }
    
    getEnemies() {
        const allEnemies = [...this.enemies];
        if (this.boss) {
            allEnemies.push(...this.boss.minions);
        }
        return allEnemies;
    }
}
