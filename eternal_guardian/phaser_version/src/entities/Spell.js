/**
 * 法术投射物
 */
class SpellProjectile extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, targetX, targetY, spellType) {
        super(scene, x, y, null);
        
        this.scene = scene;
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.spellType = spellType;
        this.config = GameConfig.spells[spellType];
        
        // 计算方向
        const angle = Phaser.Math.Angle.Between(x, y, targetX, targetY);
        this.body.setVelocity(
            Math.cos(angle) * this.config.speed,
            Math.sin(angle) * this.config.speed
        );
        
        this.damage = this.config.damage;
        this.lifetime = this.config.lifetime;
        this.alive = true;
        
        // 追踪
        this.homing = this.config.homing;
        this.target = null;
        this.homingStrength = 0.1;
        
        // 旋转
        this.rotation = 0;
        
        this.createVisuals();
        this.body.setCircle(this.config.size);
    }
    
    createVisuals() {
        const size = this.config.size * 3;
        const graphics = this.scene.add.graphics();
        
        if (this.spellType === 'fireball') {
            // 火球 - 发光效果
            for (let i = 3; i >= 0; i--) {
                const alpha = 0.3 - i * 0.08;
                const radius = this.config.size * (3 - i);
                const color = Phaser.Display.Color.GetColor(255, 100 + i * 30, 0);
                graphics.fillStyle(color.color, alpha);
                graphics.fillCircle(size / 2, size / 2, radius);
            }
            
            // 核心
            graphics.fillStyle(this.config.color, 1);
            graphics.fillCircle(size / 2, size / 2, this.config.size);
            graphics.fillStyle(0xFFFF00, 1);
            graphics.fillCircle(size / 2, size / 2, this.config.size / 2);
            
        } else if (this.spellType === 'iceSpike') {
            // 冰锥 - 菱形
            graphics.fillStyle(this.config.color, 1);
            const points = [
                { x: size / 2, y: size / 2 - this.config.size },
                { x: size / 2 + this.config.size / 2, y: size / 2 },
                { x: size / 2, y: size / 2 + this.config.size },
                { x: size / 2 - this.config.size / 2, y: size / 2 }
            ];
            graphics.fillPoints(points, true);
            graphics.lineStyle(2, 0xFFFFFF, 1);
            graphics.strokePoints(points, true);
            
        } else if (this.spellType === 'arcaneMissile') {
            // 奥术飞弹 - 六边形
            graphics.fillStyle(this.config.color, 1);
            const points = [];
            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI / 3) * i;
                points.push({
                    x: size / 2 + Math.cos(angle) * this.config.size,
                    y: size / 2 + Math.sin(angle) * this.config.size
                });
            }
            graphics.fillPoints(points, true);
            graphics.lineStyle(2, 0xFFFFFF, 1);
            graphics.strokePoints(points, true);
            
            // 中心
            graphics.fillStyle(0xFFFFFF, 1);
            graphics.fillCircle(size / 2, size / 2, this.config.size / 3);
        }
        
        graphics.generateTexture(`spell_${this.spellType}`, size, size);
        graphics.destroy();
        
        this.setTexture(`spell_${this.spellType}`);
        this.setOrigin(0.5);
    }
    
    update(delta, enemies) {
        if (!this.alive) return;
        
        const dt = delta / 1000;
        
        // 追踪目标
        if (this.homing && enemies.length > 0) {
            this.updateHoming(enemies);
        }
        
        // 旋转
        this.rotation += 5 * dt;
        this.setRotation(this.rotation);
        
        // 生成拖尾效果
        if (this.config.trail) {
            this.scene.particleSystem.spawnTrail(
                this.x, this.y,
                this.body.velocity.x, this.body.velocity.y,
                `${this.spellType}Trail`, 1
            );
        }
        
        // 更新生命周期
        this.lifetime -= delta;
        if (this.lifetime <= 0) {
            this.alive = false;
            this.destroy();
        }
    }
    
    updateHoming(enemies) {
        // 寻找最近的目标
        if (!this.target || !this.target.active) {
            let closest = null;
            let closestDist = Infinity;
            
            for (const enemy of enemies) {
                if (enemy.active && enemy.alive) {
                    const dist = Phaser.Math.Distance.Between(this.x, this.y, enemy.x, enemy.y);
                    if (dist < closestDist) {
                        closestDist = dist;
                        closest = enemy;
                    }
                }
            }
            this.target = closest;
        }
        
        // 追踪目标
        if (this.target && this.target.active) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, this.target.x, this.target.y);
            const targetVx = Math.cos(angle) * this.config.speed;
            const targetVy = Math.sin(angle) * this.config.speed;
            
            // 平滑转向
            this.body.velocity.x += (targetVx - this.body.velocity.x) * this.homingStrength;
            this.body.velocity.y += (targetVy - this.body.velocity.y) * this.homingStrength;
            
            // 保持速度
            const currentSpeed = Math.sqrt(
                this.body.velocity.x ** 2 + this.body.velocity.y ** 2
            );
            if (currentSpeed > 0) {
                this.body.velocity.x = (this.body.velocity.x / currentSpeed) * this.config.speed;
                this.body.velocity.y = (this.body.velocity.y / currentSpeed) * this.config.speed;
            }
        }
    }
    
    hit() {
        this.alive = false;
        
        // 命中特效
        this.scene.particleSystem.spawnSpellEffect(this.x, this.y, this.spellType);
        
        this.destroy();
    }
}
