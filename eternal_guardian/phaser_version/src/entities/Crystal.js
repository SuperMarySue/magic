/**
 * 核心水晶 - 玩家需要保护的目标
 */
class Crystal extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, null);
        
        this.scene = scene;
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        // 属性
        this.maxHealth = GameConfig.crystal.maxHealth;
        this.health = this.maxHealth;
        this.size = GameConfig.crystal.size;
        
        // 动画
        this.rotation = 0;
        this.pulse = 0;
        this.floatOffset = 0;
        
        // 状态
        this.invincible = false;
        this.invincibleTimer = 0;
        
        // 创建视觉
        this.createVisuals();
        
        // 物理设置
        this.body.setCircle(this.size);
        this.body.setImmovable(true);
    }
    
    createVisuals() {
        // 创建水晶纹理
        const graphics = this.scene.add.graphics();
        const size = this.size * 2.5;
        
        // 发光效果
        for (let i = 3; i >= 0; i--) {
            const alpha = 0.2 - i * 0.05;
            const radius = this.size + 20 + i * 10;
            graphics.fillStyle(GameConfig.crystal.glowColor, alpha);
            graphics.fillCircle(size / 2, size / 2, radius);
        }
        
        // 水晶主体
        graphics.fillStyle(GameConfig.crystal.color, 1);
        this.drawHexagon(graphics, size / 2, size / 2, this.size);
        
        // 边框
        graphics.lineStyle(3, 0xFFFFFF, 1);
        this.drawHexagon(graphics, size / 2, size / 2, this.size);
        
        // 核心
        graphics.fillStyle(GameConfig.crystal.glowColor, 1);
        this.drawHexagon(graphics, size / 2, size / 2, this.size * 0.6);
        
        graphics.generateTexture('crystal', size, size);
        graphics.destroy();
        
        this.setTexture('crystal');
        this.setOrigin(0.5);
    }
    
    drawHexagon(graphics, x, y, radius) {
        const points = [];
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i - Math.PI / 2;
            points.push({
                x: x + Math.cos(angle) * radius,
                y: y + Math.sin(angle) * radius
            });
        }
        graphics.fillPoints(points, true);
        graphics.strokePoints(points, true);
    }
    
    update(delta) {
        const dt = delta / 1000;
        
        // 更新动画
        this.rotation += 0.5 * dt;
        this.pulse += 0.1 * dt;
        this.floatOffset += dt;
        
        // 漂浮效果
        this.y += Math.sin(this.floatOffset) * 0.5;
        
        // 脉动效果
        const scale = 1 + Math.sin(this.pulse) * 0.05;
        this.setScale(scale);
        
        // 更新无敌时间
        if (this.invincible) {
            this.invincibleTimer -= delta;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
                this.setAlpha(1);
            } else {
                // 闪烁
                this.setAlpha(0.5 + Math.sin(this.scene.time.now / 50) * 0.5);
            }
        }
    }
    
    takeDamage(damage) {
        if (this.invincible) return false;
        
        this.health -= damage;
        this.invincible = true;
        this.invincibleTimer = 500;
        
        // 受击效果
        this.setTint(0xFF0000);
        this.scene.time.delayedCall(100, () => this.clearTint());
        
        // 屏幕震动
        this.scene.cameras.main.shake(200, 0.01);
        
        return true;
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    getHealthPercent() {
        return this.health / this.maxHealth;
    }
}
