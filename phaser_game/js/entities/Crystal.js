class Crystal extends Entity {
    constructor(scene, x, y) {
        super(scene, x, y);
        this.size = 60;
        
        this.maxHealth = CONFIG.CRYSTAL.MAX_HEALTH;
        this.health = this.maxHealth;
        this.pulseTimer = 0;
        this.damageFlash = 0;
        
        this.graphics = scene.add.graphics();
        this.add(this.graphics);
        
        this._drawBody();
    }
    
    takeDamage(damage) {
        this.health -= damage;
        this.damageFlash = 300;
        this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.red, 10, 3, 0.4);
        
        if (this.health <= 0) {
            this.health = 0;
            this.active = false;
        }
        
        return damage;
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    isDestroyed() {
        return this.health <= 0;
    }
    
    update(dt) {
        this.pulseTimer += dt * 0.002;
        if (this.damageFlash > 0) {
            this.damageFlash -= dt;
        }
        this._drawBody();
    }
    
    _drawBody() {
        this.graphics.clear();
        
        const pulse = Math.sin(this.pulseTimer) * 0.2 + 1.0;
        const crystalHeight = 70 * pulse;
        const crystalWidth = 40 * pulse;
        
        const glowAlpha = 0.5 + 0.3 * Math.sin(this.pulseTimer);
        this.graphics.fillStyle(CONFIG.COLORS.cyan, glowAlpha);
        this.graphics.fillEllipse(0, 0, 100, 120);
        
        const points = [
            { x: 0, y: -crystalHeight },
            { x: crystalWidth / 2, y: -crystalHeight / 3 },
            { x: crystalWidth / 3, y: crystalHeight / 4 },
            { x: 0, y: crystalHeight / 2 },
            { x: -crystalWidth / 3, y: crystalHeight / 4 },
            { x: -crystalWidth / 2, y: -crystalHeight / 3 }
        ];
        
        const color = this.damageFlash > 0 ? CONFIG.COLORS.white : CONFIG.COLORS.cyan;
        this.graphics.fillStyle(color, 1);
        this.graphics.fillPoints(points, true);
        this.graphics.lineStyle(2, CONFIG.COLORS.white, 1);
        this.graphics.strokePoints(points, true);
        
        const innerPoints = [
            { x: 0, y: -crystalHeight * 0.6 },
            { x: crystalWidth * 0.25, y: -crystalHeight * 0.1 },
            { x: 0, y: crystalHeight * 0.2 },
            { x: -crystalWidth * 0.25, y: -crystalHeight * 0.1 }
        ];
        this.graphics.fillStyle(CONFIG.COLORS.white, 1);
        this.graphics.fillPoints(innerPoints, true);
        
        for (let i = 0; i < 3; i++) {
            const angle = this.pulseTimer + i * 2 * Math.PI / 3;
            const orbitX = 50 * Math.cos(angle);
            const orbitY = 30 * Math.sin(angle);
            this.graphics.fillStyle(CONFIG.COLORS.cyan, 1);
            this.graphics.fillCircle(orbitX, orbitY, 5);
        }
    }
    
    drawUI(scene) {
        const barWidth = 150;
        const barHeight = 12;
        const healthPct = this.health / this.maxHealth;
        
        const barX = CONFIG.SCREEN_WIDTH / 2 - barWidth / 2;
        const barY = 15;
        
        const graphics = scene.add.graphics();
        graphics.fillStyle(0x28143c, 1);
        graphics.fillRoundedRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4, 3);
        graphics.fillStyle(0x141e3c, 1);
        graphics.fillRoundedRect(barX, barY, barWidth, barHeight, 2);
        graphics.fillStyle(CONFIG.COLORS.cyan, 1);
        graphics.fillRoundedRect(barX, barY, barWidth * healthPct, barHeight, 2);
        graphics.lineStyle(2, 0xffffff, 1);
        graphics.strokeRoundedRect(barX, barY, barWidth, barHeight, 2);
        
        const healthText = scene.add.text(CONFIG.SCREEN_WIDTH / 2, barY + barHeight + 5, 
            `核心水晶: ${Math.floor(this.health)}/${this.maxHealth}`, {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5, 0);
        
        return { graphics, healthText };
    }
}
