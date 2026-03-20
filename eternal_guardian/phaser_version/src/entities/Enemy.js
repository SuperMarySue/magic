/**
 * 敌人基类
 */
class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, enemyType) {
        super(scene, x, y, null);
        
        this.scene = scene;
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // 配置
        this.enemyType = enemyType;
        this.config = GameConfig.enemies[enemyType];
        
        // 属性
        this.maxHealth = this.config.health;
        this.health = this.maxHealth;
        this.speed = this.config.speed;
        this.damage = this.config.damage;
        this.exp = this.config.exp;
        
        // AI状态
        this.state = 'wander'; // wander, chase, attack, flee
        this.alive = true;
        
        // 移动
        this.wanderTarget = null;
        this.wanderTimer = 0;
        
        // 攻击
        this.attackTimer = 0;
        
        // 状态效果
        this.slowed = false;
        this.slowTimer = 0;
        this.slowFactor = 1;
        
        // 狂暴
        this.rageMode = false;
        
        // 创建视觉
        this.createVisuals();
        
        // 物理设置
        this.body.setCircle(this.config.size);
    }
    
    createVisuals() {
        const size = this.config.size * 2.5;
        const graphics = this.scene.add.graphics();
        
        if (this.enemyType === 'shadowBat') {
            // 暗影蝠
            graphics.fillStyle(this.config.color, 1);
            graphics.fillEllipse(size / 2, size / 2, this.config.size * 2, this.config.size);
            
            // 眼睛
            graphics.fillStyle(0xFF0000, 1);
            graphics.fillCircle(size / 2 - 5, size / 2 - 2, 3);
            graphics.fillCircle(size / 2 + 5, size / 2 - 2, 3);
        } else if (this.enemyType === 'cursedGolem') {
            // 被诅咒的傀儡
            graphics.fillStyle(this.config.color, 1);
            graphics.fillRect(size / 2 - this.config.size, size / 2 - this.config.size,
                            this.config.size * 2, this.config.size * 2);
            
            // 眼睛
            graphics.fillStyle(0xFF0000, 1);
            graphics.fillCircle(size / 2 - 10, size / 2 - 5, 6);
            graphics.fillCircle(size / 2 + 10, size / 2 - 5, 6);
        } else if (this.enemyType === 'elementalLord') {
            // 元素领主
            graphics.fillStyle(this.config.color, 1);
            graphics.fillCircle(size / 2, size / 2, this.config.size);
            
            // 核心
            graphics.fillStyle(0xFF0032, 1);
            graphics.fillCircle(size / 2, size / 2, this.config.size - 10);
        }
        
        graphics.generateTexture(`enemy_${this.enemyType}`, size, size);
        graphics.destroy();
        
        this.setTexture(`enemy_${this.enemyType}`);
        this.setOrigin(0.5);
    }
    
    update(delta, mage, crystal, obstacles) {
        if (!this.alive) return;
        
        const dt = delta / 1000;
        
        // 更新状态效果
        if (this.slowed) {
            this.slowTimer -= delta;
            if (this.slowTimer <= 0) {
                this.slowed = false;
                this.slowFactor = 1;
            }
        }
        
        // 更新攻击冷却
        if (this.attackTimer > 0) {
            this.attackTimer -= delta;
        }
        
        // AI状态机
        switch (this.state) {
            case 'wander':
                this.updateWander(dt, mage, crystal, obstacles);
                break;
            case 'chase':
                this.updateChase(dt, mage, obstacles);
                break;
            case 'attack':
                this.updateAttack(dt, mage);
                break;
            case 'flee':
                this.updateFlee(dt, mage, obstacles);
                break;
        }
        
        // 动画
        this.updateAnimation();
    }
    
    updateWander(dt, mage, crystal, obstacles) {
        const distToMage = Phaser.Math.Distance.Between(this.x, this.y, mage.x, mage.y);
        
        // 检测玩家
        if (distToMage < this.config.detectionRange) {
            this.state = 'chase';
            return;
        }
        
        // 向水晶移动
        if (crystal && crystal.health > 0) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, crystal.x, crystal.y);
            this.body.setVelocity(
                Math.cos(angle) * this.speed * this.slowFactor,
                Math.sin(angle) * this.speed * this.slowFactor
            );
        }
    }
    
    updateChase(dt, mage, obstacles) {
        const distToMage = Phaser.Math.Distance.Between(this.x, this.y, mage.x, mage.y);
        
        // 进入攻击范围
        if (distToMage < this.config.attackRange) {
            this.state = 'attack';
            return;
        }
        
        // 丢失目标
        if (distToMage > this.config.detectionRange * 1.5) {
            this.state = 'wander';
            return;
        }
        
        // 追踪玩家
        const angle = Phaser.Math.Angle.Between(this.x, this.y, mage.x, mage.y);
        this.body.setVelocity(
            Math.cos(angle) * this.speed * this.slowFactor,
            Math.sin(angle) * this.speed * this.slowFactor
        );
    }
    
    updateAttack(dt, mage) {
        const distToMage = Phaser.Math.Distance.Between(this.x, this.y, mage.x, mage.y);
        
        // 目标离开攻击范围
        if (distToMage > this.config.attackRange * 1.2) {
            this.state = 'chase';
            return;
        }
        
        // 停止移动
        this.body.setVelocity(0, 0);
        
        // 执行攻击
        if (this.attackTimer <= 0) {
            this.performAttack(mage);
            this.attackTimer = this.config.attackCooldown;
        }
    }
    
    updateFlee(dt, mage, obstacles) {
        // 远离玩家
        const angle = Phaser.Math.Angle.Between(mage.x, mage.y, this.x, this.y);
        this.body.setVelocity(
            Math.cos(angle) * this.speed * this.slowFactor,
            Math.sin(angle) * this.speed * this.slowFactor
        );
        
        // 逃跑足够远后恢复游荡
        const distToMage = Phaser.Math.Distance.Between(this.x, this.y, mage.x, mage.y);
        if (distToMage > 500) {
            this.state = 'wander';
        }
    }
    
    performAttack(mage) {
        if (this.enemyType === 'shadowBat') {
            mage.takeDamage(this.damage);
        }
    }
    
    updateAnimation() {
        // 根据移动方向翻转
        if (this.body.velocity.x < 0) {
            this.setFlipX(true);
        } else if (this.body.velocity.x > 0) {
            this.setFlipX(false);
        }
        
        // 狂暴效果
        if (this.rageMode) {
            const pulse = 1 + Math.sin(this.scene.time.now / 100) * 0.1;
            this.setScale(pulse);
        }
    }
    
    takeDamage(damage, spellType) {
        this.health -= damage;
        
        // 冰系法术减速
        if (spellType === 'iceSpike') {
            if (Math.random() < GameConfig.spells.iceSpike.slowChance) {
                this.applySlow(GameConfig.spells.iceSpike.slowDuration,
                             GameConfig.spells.iceSpike.slowFactor);
            }
        }
        
        // 受击效果
        this.setTint(0xFFFFFF);
        this.scene.time.delayedCall(100, () => this.clearTint());
        
        // 检查死亡
        if (this.health <= 0) {
            this.die();
        }
        
        // 检查狂暴
        if (this.enemyType === 'elementalLord') {
            if (this.health / this.maxHealth < this.config.rageThreshold && !this.rageMode) {
                this.rageMode = true;
                this.speed *= this.config.rageMultiplier;
                this.damage *= this.config.rageMultiplier;
            }
        }
    }
    
    applySlow(duration, factor) {
        this.slowed = true;
        this.slowTimer = duration;
        this.slowFactor = factor;
    }
    
    die() {
        this.alive = false;
        this.body.setVelocity(0, 0);
        
        // 死亡特效
        this.scene.particleSystem.spawnDeathEffect(this.x, this.y, this.config.color);
        
        // 掉落魔法精华
        for (let i = 0; i < Math.floor(this.exp / 2); i++) {
            const essence = new MagicEssence(this.scene,
                this.x + Phaser.Math.Between(-20, 20),
                this.y + Phaser.Math.Between(-20, 20));
            this.scene.essences.push(essence);
        }
        
        this.destroy();
    }
}

/**
 * 魔法精华 - 可收集的资源
 */
class MagicEssence extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, null);
        
        this.scene = scene;
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.amount = 1;
        this.floatOffset = Math.random() * Math.PI * 2;
        this.lifetime = 10; // 10秒
        this.collected = false;
        
        this.createVisuals();
        this.body.setCircle(8);
    }
    
    createVisuals() {
        const graphics = this.scene.add.graphics();
        const size = 20;
        
        // 发光
        graphics.fillStyle(0x00FFC8, 0.5);
        graphics.fillCircle(size / 2, size / 2, 10);
        
        // 核心
        graphics.fillStyle(0x00FFC8, 1);
        graphics.fillCircle(size / 2, size / 2, 6);
        graphics.fillStyle(0xFFFFFF, 1);
        graphics.fillCircle(size / 2, size / 2, 3);
        
        graphics.generateTexture('essence', size, size);
        graphics.destroy();
        
        this.setTexture('essence');
        this.setOrigin(0.5);
    }
    
    update(delta, mage) {
        if (this.collected) return;
        
        const dt = delta / 1000;
        
        // 漂浮动画
        this.floatOffset += dt * 2;
        this.y += Math.sin(this.floatOffset) * 0.3;
        
        // 向玩家移动（磁力）
        const dist = Phaser.Math.Distance.Between(this.x, this.y, mage.x, mage.y);
        if (dist < 100) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, mage.x, mage.y);
            const speed = 5 * (1 - dist / 100);
            this.body.setVelocity(
                Math.cos(angle) * speed,
                Math.sin(angle) * speed
            );
        } else {
            this.body.setVelocity(0, 0);
        }
        
        // 更新生命周期
        this.lifetime -= dt;
        if (this.lifetime <= 0) {
            this.destroy();
            return false;
        }
        
        return true;
    }
    
    collect() {
        this.collected = true;
        
        // 收集动画
        this.scene.tweens.add({
            targets: this,
            scale: 0,
            duration: 200,
            onComplete: () => this.destroy()
        });
        
        return this.amount;
    }
}
