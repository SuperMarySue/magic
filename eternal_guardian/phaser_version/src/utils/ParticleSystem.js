/**
 * 粒子系统 - 用于创建各种视觉效果
 */
class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.graphics = scene.add.graphics();
    }
    
    /**
     * 创建单个粒子
     */
    createParticle(x, y, vx, vy, size, color, lifetime, fade = true) {
        return {
            x, y, vx, vy, size, color, lifetime, maxLifetime: lifetime,
            fade, alive: true, alpha: 1
        };
    }
    
    /**
     * 生成爆发式粒子效果
     */
    spawnBurst(x, y, count, speedRange, sizeRange, colors, lifetimeRange, spread = Math.PI * 2, angleOffset = 0) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * spread + angleOffset;
            const speed = Phaser.Math.Between(speedRange.min, speedRange.max);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Phaser.Math.Between(sizeRange.min, sizeRange.max);
            const color = Phaser.Utils.Array.GetRandom(colors);
            const lifetime = Phaser.Math.Between(lifetimeRange.min, lifetimeRange.max);
            
            this.particles.push(this.createParticle(x, y, vx, vy, size, color, lifetime));
        }
    }
    
    /**
     * 生成拖尾粒子效果
     */
    spawnTrail(x, y, vx, vy, particleType = 'fireTrail', density = 1) {
        const config = GameConfig.particles[particleType];
        if (!config) return;
        
        for (let i = 0; i < density; i++) {
            const offsetX = Phaser.Math.Between(-5, 5);
            const offsetY = Phaser.Math.Between(-5, 5);
            const size = Phaser.Math.Between(config.size.min, config.size.max);
            const color = Phaser.Utils.Array.GetRandom(config.colors);
            const lifetime = Phaser.Math.Between(config.lifetime.min, config.lifetime.max);
            const pvx = vx * 0.3 + Phaser.Math.Between(-1, 1);
            const pvy = vy * 0.3 + Phaser.Math.Between(-1, 1);
            
            this.particles.push(this.createParticle(
                x + offsetX, y + offsetY, pvx, pvy, size, color, lifetime
            ));
        }
    }
    
    /**
     * 生成敌人死亡效果
     */
    spawnDeathEffect(x, y, color) {
        const config = GameConfig.particles.deathBurst;
        const colors = color ? [color] : config.colors;
        this.spawnBurst(x, y, 20, { min: 1, max: 4 }, config.size, colors, config.lifetime);
    }
    
    /**
     * 生成魔法精华粒子
     */
    spawnEssence(x, y, count = 1) {
        const config = GameConfig.particles.essence;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Phaser.Math.FloatBetween(0.5, 2);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Phaser.Math.Between(config.size.min, config.size.max);
            const color = Phaser.Utils.Array.GetRandom(config.colors);
            const lifetime = Phaser.Math.Between(config.lifetime.min, config.lifetime.max);
            
            this.particles.push(this.createParticle(x, y, vx, vy, size, color, lifetime));
        }
    }
    
    /**
     * 生成护盾涟漪效果
     */
    spawnShieldRipple(x, y, radius) {
        const config = GameConfig.particles.shieldRipple;
        const count = Math.floor(radius / 5);
        
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const px = x + Math.cos(angle) * radius;
            const py = y + Math.sin(angle) * radius;
            const vx = Math.cos(angle) * Phaser.Math.FloatBetween(0.5, 1.5);
            const vy = Math.sin(angle) * Phaser.Math.FloatBetween(0.5, 1.5);
            const size = Phaser.Math.Between(config.size.min, config.size.max);
            const color = Phaser.Utils.Array.GetRandom(config.colors);
            const lifetime = Phaser.Math.Between(config.lifetime.min, config.lifetime.max);
            
            this.particles.push(this.createParticle(px, py, vx, vy, size, color, lifetime));
        }
    }
    
    /**
     * 生成法术效果
     */
    spawnSpellEffect(x, y, spellType) {
        if (spellType === 'fireball') {
            const config = GameConfig.particles.fireTrail;
            this.spawnBurst(x, y, 10, { min: 2, max: 5 }, config.size, config.colors, config.lifetime);
        } else if (spellType === 'iceSpike') {
            const config = GameConfig.particles.iceSparkle;
            this.spawnBurst(x, y, 15, { min: 1, max: 3 }, config.size, config.colors, config.lifetime);
        } else if (spellType === 'arcaneMissile') {
            const config = GameConfig.particles.arcaneRune;
            this.spawnBurst(x, y, 8, { min: 2, max: 4 }, config.size, config.colors, config.lifetime);
        }
    }
    
    /**
     * 更新所有粒子
     */
    update(delta) {
        const dt = delta / 1000;
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            // 更新位置
            p.x += p.vx * dt * 60;
            p.y += p.vy * dt * 60;
            
            // 更新生命周期
            p.lifetime -= delta;
            
            // 更新透明度
            if (p.fade) {
                p.alpha = p.lifetime / p.maxLifetime;
            }
            
            // 移除死亡粒子
            if (p.lifetime <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    /**
     * 绘制所有粒子
     */
    draw(cameraX, cameraY) {
        this.graphics.clear();
        
        for (const p of this.particles) {
            const screenX = p.x - cameraX;
            const screenY = p.y - cameraY;
            
            // 检查是否在屏幕内
            if (screenX < -50 || screenX > this.scene.scale.width + 50 ||
                screenY < -50 || screenY > this.scene.scale.height + 50) {
                continue;
            }
            
            const alpha = Math.floor(p.alpha * 255);
            const color = (p.color & 0xFFFFFF) | (alpha << 24);
            
            this.graphics.fillStyle(p.color, p.alpha);
            this.graphics.fillCircle(screenX, screenY, p.size);
        }
    }
    
    /**
     * 清除所有粒子
     */
    clear() {
        this.particles = [];
        this.graphics.clear();
    }
}

/**
 * 天气效果系统
 */
class WeatherSystem {
    constructor(scene, weatherType = 'rain') {
        this.scene = scene;
        this.weatherType = weatherType;
        this.particles = [];
        this.intensity = 1;
        this.wind = 0;
        this.graphics = scene.add.graphics();
    }
    
    setWeather(weatherType) {
        this.weatherType = weatherType;
        this.particles = [];
    }
    
    update(delta, screenWidth, screenHeight, cameraX, cameraY) {
        const spawnCount = Math.floor(10 * this.intensity);
        
        // 生成新粒子
        for (let i = 0; i < spawnCount; i++) {
            if (this.weatherType === 'rain') {
                this.particles.push({
                    x: cameraX + Math.random() * screenWidth,
                    y: cameraY - 50,
                    vx: this.wind + Phaser.Math.FloatBetween(-1, 1),
                    vy: Phaser.Math.FloatBetween(10, 15),
                    length: Phaser.Math.FloatBetween(10, 20),
                    alpha: Phaser.Math.FloatBetween(0.4, 0.8)
                });
            } else if (this.weatherType === 'snow') {
                this.particles.push({
                    x: cameraX + Math.random() * screenWidth,
                    y: cameraY - 50,
                    vx: this.wind + Phaser.Math.FloatBetween(-2, 2),
                    vy: Phaser.Math.FloatBetween(1, 3),
                    size: Phaser.Math.FloatBetween(2, 5),
                    alpha: Phaser.Math.FloatBetween(0.6, 1)
                });
            } else if (this.weatherType === 'fog') {
                this.particles.push({
                    x: cameraX + Math.random() * screenWidth,
                    y: cameraY + Math.random() * screenHeight,
                    vx: this.wind * 0.5,
                    vy: 0,
                    size: Phaser.Math.FloatBetween(20, 60),
                    alpha: Phaser.Math.FloatBetween(0.04, 0.12)
                });
            }
        }
        
        // 更新现有粒子
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            
            // 移除超出屏幕的粒子
            if (p.y > cameraY + screenHeight + 100 ||
                p.x < cameraX - 100 ||
                p.x > cameraX + screenWidth + 100) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    draw(cameraX, cameraY) {
        this.graphics.clear();
        
        for (const p of this.particles) {
            const screenX = p.x - cameraX;
            const screenY = p.y - cameraY;
            
            if (this.weatherType === 'rain') {
                const endX = screenX + p.vx * 2;
                const endY = screenY + p.length;
                this.graphics.lineStyle(2, 0x9696C8, p.alpha);
                this.graphics.lineBetween(screenX, screenY, endX, endY);
            } else if (this.weatherType === 'snow') {
                this.graphics.fillStyle(0xFFFFFF, p.alpha);
                this.graphics.fillCircle(screenX, screenY, p.size);
            } else if (this.weatherType === 'fog') {
                this.graphics.fillStyle(0xC8C8C8, p.alpha);
                this.graphics.fillCircle(screenX, screenY, p.size);
            }
        }
    }
}
