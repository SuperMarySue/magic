/**
 * 法师角色类 - 玩家控制的主角
 */
class Mage extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, null);
        
        this.scene = scene;
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // 基础属性
        this.speed = GameConfig.mage.speed;
        this.maxHealth = GameConfig.mage.health;
        this.health = this.maxHealth;
        this.maxMana = GameConfig.mage.mana;
        this.mana = this.maxMana;
        this.manaRegen = GameConfig.mage.manaRegen;
        
        // 状态
        this.state = 'normal'; // normal, dash, hit
        this.invincible = false;
        this.shieldActive = false;
        
        // 闪现
        this.dashCooldown = 0;
        this.dashCooldownMax = GameConfig.mage.dashCooldown;
        this.dashTimer = 0;
        this.dashDuration = 200;
        
        // 法术
        this.currentSpell = 'fireball';
        this.spellCooldowns = {
            fireball: 0,
            iceSpike: 0,
            arcaneMissile: 0,
        };
        
        // 资源
        this.essence = 0;
        this.elementalFragments = {
            fire: true,
            ice: false,
            arcane: false,
        };
        
        // 物理设置
        this.body.setCircle(GameConfig.mage.size);
        this.body.setCollideWorldBounds(true);
        
        // 朝向
        this.facingAngle = 0;
        
        // 创建视觉
        this.createVisuals();
    }
    
    createVisuals() {
        // 创建法师图形
        const graphics = this.scene.add.graphics();
        
        // 主体
        graphics.fillStyle(GameConfig.mage.color, 1);
        graphics.fillCircle(0, 0, GameConfig.mage.size);
        graphics.fillStyle(0xFFFFFF, 1);
        graphics.fillCircle(0, 0, GameConfig.mage.size - 2);
        graphics.fillStyle(GameConfig.mage.color, 1);
        graphics.fillCircle(0, 0, GameConfig.mage.size - 5);
        
        // 生成纹理
        graphics.generateTexture('mage', GameConfig.mage.size * 2, GameConfig.mage.size * 2);
        graphics.destroy();
        
        // 护盾图形
        const shieldGraphics = this.scene.add.graphics();
        shieldGraphics.lineStyle(3, GameConfig.colors.shield, 0.8);
        shieldGraphics.strokeCircle(0, 0, GameConfig.spells.shield.size);
        shieldGraphics.fillStyle(GameConfig.colors.shield, 0.3);
        shieldGraphics.fillCircle(0, 0, GameConfig.spells.shield.size);
        shieldGraphics.generateTexture('shield', GameConfig.spells.shield.size * 2.5, GameConfig.spells.shield.size * 2.5);
        shieldGraphics.destroy();
        
        // 护盾精灵
        this.shieldSprite = this.scene.add.sprite(0, 0, 'shield');
        this.shieldSprite.setVisible(false);
        
        // 设置纹理
        this.setTexture('mage');
    }
    
    update(delta, keys, mousePos, mouseButtons) {
        const dt = delta;
        
        // 更新无敌时间
        if (this.invincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
                this.setAlpha(1);
            } else {
                // 闪烁效果
                this.setAlpha(0.5 + Math.sin(this.scene.time.now / 50) * 0.5);
            }
        }
        
        // 更新冷却
        if (this.dashCooldown > 0) {
            this.dashCooldown -= dt;
        }
        for (const spell in this.spellCooldowns) {
            if (this.spellCooldowns[spell] > 0) {
                this.spellCooldowns[spell] -= dt;
            }
        }
        
        // 状态机
        if (this.state === 'dash') {
            this.updateDash(dt);
        } else if (this.state === 'hit') {
            this.updateHit(dt);
        } else {
            this.updateNormal(dt, keys, mousePos, mouseButtons);
        }
        
        // 恢复法力
        if (!this.shieldActive) {
            this.mana = Math.min(this.maxMana, this.mana + this.manaRegen * dt / 1000);
        } else {
            this.mana -= GameConfig.spells.shield.drainRate * dt / 1000;
            if (this.mana <= 0) {
                this.shieldActive = false;
                this.mana = 0;
            }
        }
        
        // 更新护盾位置
        this.shieldSprite.setPosition(this.x, this.y);
        this.shieldSprite.setVisible(this.shieldActive);
        if (this.shieldActive) {
            this.shieldSprite.setRotation(this.scene.time.now / 500);
        }
    }
    
    updateNormal(delta, keys, mousePos, mouseButtons) {
        // 计算移动
        let dx = 0;
        let dy = 0;
        
        if (keys.W.isDown || keys.UP.isDown) dy -= 1;
        if (keys.S.isDown || keys.DOWN.isDown) dy += 1;
        if (keys.A.isDown || keys.LEFT.isDown) dx -= 1;
        if (keys.D.isDown || keys.RIGHT.isDown) dx += 1;
        
        // 归一化
        if (dx !== 0 || dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
            
            // 更新朝向
            this.facingAngle = Math.atan2(dy, dx);
        }
        
        // 设置速度
        this.body.setVelocity(dx * this.speed, dy * this.speed);
        
        // 处理输入
        this.handleInput(keys, mousePos, mouseButtons);
    }
    
    handleInput(keys, mousePos, mouseButtons) {
        // 闪现
        if (keys.SHIFT.isDown && this.dashCooldown <= 0) {
            this.startDash();
        }
        
        // 护盾
        if (mouseButtons.right) {
            if (this.mana >= GameConfig.spells.shield.manaCost) {
                this.shieldActive = true;
            } else {
                this.shieldActive = false;
            }
        } else {
            this.shieldActive = false;
        }
    }
    
    startDash() {
        if (this.mana < GameConfig.mage.dashCost) return;
        
        this.mana -= GameConfig.mage.dashCost;
        this.state = 'dash';
        this.dashTimer = this.dashDuration;
        this.dashCooldown = this.dashCooldownMax;
        this.invincible = true;
        this.invincibleTimer = this.dashDuration;
        
        // 计算闪现速度
        const dashSpeed = GameConfig.mage.dashDistance / (this.dashDuration / 1000);
        this.body.setVelocity(
            Math.cos(this.facingAngle) * dashSpeed,
            Math.sin(this.facingAngle) * dashSpeed
        );
        
        // 创建拖尾效果
        this.createDashTrail();
    }
    
    createDashTrail() {
        // 闪现拖尾效果
        for (let i = 0; i < 5; i++) {
            this.scene.time.delayedCall(i * 50, () => {
                const trail = this.scene.add.sprite(this.x, this.y, 'mage');
                trail.setAlpha(0.5 - i * 0.1);
                trail.setScale(1 - i * 0.15);
                this.scene.tweens.add({
                    targets: trail,
                    alpha: 0,
                    duration: 300,
                    onComplete: () => trail.destroy()
                });
            });
        }
    }
    
    updateDash(delta) {
        this.dashTimer -= delta;
        
        if (this.dashTimer <= 0) {
            this.state = 'normal';
            this.body.setVelocity(0, 0);
        }
    }
    
    updateHit(delta) {
        if (!this.invincible) {
            this.state = 'normal';
        }
    }
    
    castSpell(targetX, targetY) {
        if (this.spellCooldowns[this.currentSpell] > 0) return null;
        
        const spellConfig = GameConfig.spells[this.currentSpell];
        if (this.mana < spellConfig.manaCost) return null;
        
        this.mana -= spellConfig.manaCost;
        this.spellCooldowns[this.currentSpell] = spellConfig.cooldown;
        
        // 创建法术投射物
        const spell = new SpellProjectile(this.scene, this.x, this.y, targetX, targetY, this.currentSpell);
        return spell;
    }
    
    takeDamage(damage, knockbackX = 0, knockbackY = 0) {
        if (this.invincible) return false;
        
        // 护盾减伤
        if (this.shieldActive) {
            damage *= (1 - GameConfig.spells.shield.damageReduction);
            
            // 护盾受击效果
            this.scene.particleSystem.spawnShieldRipple(this.x, this.y, GameConfig.spells.shield.size);
        }
        
        this.health -= damage;
        this.state = 'hit';
        this.invincible = true;
        this.invincibleTimer = GameConfig.mage.invincibleTime;
        
        // 击退
        this.x += knockbackX;
        this.y += knockbackY;
        
        // 受击效果
        this.setTint(0xFF0000);
        this.scene.time.delayedCall(100, () => this.clearTint());
        
        return true;
    }
    
    collectEssence(amount) {
        this.essence += amount;
    }
    
    collectElementalFragment(elementType) {
        if (this.elementalFragments.hasOwnProperty(elementType)) {
            this.elementalFragments[elementType] = true;
        }
    }
    
    switchSpell(spellName) {
        const elementMap = {
            fireball: 'fire',
            iceSpike: 'ice',
            arcaneMissile: 'arcane'
        };
        
        const element = elementMap[spellName];
        if (element && this.elementalFragments[element]) {
            this.currentSpell = spellName;
        }
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    restoreMana(amount) {
        this.mana = Math.min(this.maxMana, this.mana + amount);
    }
    
    destroy() {
        if (this.shieldSprite) {
            this.shieldSprite.destroy();
        }
        super.destroy();
    }
}
