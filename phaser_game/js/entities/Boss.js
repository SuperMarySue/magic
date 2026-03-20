class Boss extends Enemy {
    constructor(scene, x, y, bossType) {
        const stats = CONFIG.BOSS_STATS[bossType] || CONFIG.BOSS_STATS.corrupted_nature_lord;
        
        super(scene, x, y, 'cursed_puppet');
        
        this.bossType = bossType;
        this.maxHealth = stats.health;
        this.health = this.maxHealth;
        this.speed = stats.speed;
        this.damage = stats.damage;
        this.essenceDrop = stats.essenceDrop;
        this.size = stats.size;
        this.bossName = stats.name;
        
        this.phase = 1;
        this.specialAttackCooldown = 5000;
        this.summonCooldown = 8000;
        this.minions = [];
        
        this.rageMode = false;
        this.rageThreshold = 0.3;
        
        this.attackPatterns = ['summon', 'projectile_spray', 'charge', 'area_attack'];
        this.currentPattern = 0;
        
        this.healthBarGraphics = scene.add.graphics();
    }
    
    update(dt) {
        if (!this.active) return;
        
        if (!this.rageMode && this.health < this.maxHealth * this.rageThreshold) {
            this.rageMode = true;
            this.speed *= 1.5;
            this.damage *= 1.3;
            this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.red, 50, 8, 1);
        }
        
        if (this.health < this.maxHealth * 0.6 && this.phase === 1) {
            this.phase = 2;
        } else if (this.health < this.maxHealth * 0.3 && this.phase === 2) {
            this.phase = 3;
        }
        
        super.update(dt);
        
        if (this.specialAttackCooldown > 0) {
            this.specialAttackCooldown -= dt;
        }
        if (this.summonCooldown > 0) {
            this.summonCooldown -= dt;
        }
        
        for (let i = this.minions.length - 1; i >= 0; i--) {
            this.minions[i].update(dt);
            if (!this.minions[i].active) {
                this.minions.splice(i, 1);
            }
        }
        
        this._drawHealthBar();
    }
    
    _performAttack() {
        if (this.specialAttackCooldown <= 0) {
            this._specialAttack();
            this.specialAttackCooldown = 3000 / this.phase;
        } else {
            super._performAttack();
        }
    }
    
    _specialAttack() {
        const pattern = this.attackPatterns[this.currentPattern];
        this.currentPattern = (this.currentPattern + 1) % this.attackPatterns.length;
        
        if (pattern === 'summon' && this.summonCooldown <= 0) {
            this._summonMinions();
            this.summonCooldown = 8000;
        } else if (pattern === 'projectile_spray') {
            this._projectileSpray();
        } else if (pattern === 'charge') {
            this._chargeAttack();
        } else if (pattern === 'area_attack') {
            this._areaAttack();
        }
    }
    
    _summonMinions() {
        for (let i = 0; i < 3; i++) {
            const angle = i * 2 * Math.PI / 3;
            const x = this.x + 100 * Math.cos(angle);
            const y = this.y + 100 * Math.sin(angle);
            const minion = new Enemy(this.scene, x, y, 'shadow_bat');
            minion.setTarget(this.target);
            this.minions.push(minion);
        }
        this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.purple, 30, 5, 0.6);
    }
    
    _projectileSpray() {
        this.scene.particleSystem.emit(this.x, this.y, this._getColor(), 20, 8, 0.5);
    }
    
    _chargeAttack() {
        if (this.target) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
            this.x += (dx / dist) * 100;
            this.y += (dy / dist) * 100;
            this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.orange, 30, 6, 0.5);
        }
    }
    
    _areaAttack() {
        this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.red, 50, 10, 0.8);
    }
    
    _drawBody() {
        this.graphics.clear();
        const color = this.hitFlash > 0 ? CONFIG.COLORS.white : this._getColor();
        
        if (this.rageMode) {
            const pulse = Math.sin(Date.now() * 0.01) * 0.3 + 0.7;
            this.graphics.fillStyle(CONFIG.COLORS.red, pulse * 0.5);
            this.graphics.fillCircle(0, 0, this.size);
        }
        
        if (this.bossType === 'corrupted_nature_lord') {
            this.graphics.fillStyle(CONFIG.COLORS.darkGreen, 1);
            this.graphics.fillCircle(0, 0, this.size / 2);
            for (let i = 0; i < 8; i++) {
                const angle = i * Math.PI / 4 + Date.now() * 0.002;
                const bx = (this.size / 2 - 10) * Math.cos(angle);
                const by = (this.size / 2 - 10) * Math.sin(angle);
                this.graphics.fillStyle(CONFIG.COLORS.green, 1);
                this.graphics.fillCircle(bx, by, 15);
            }
            this.graphics.fillStyle(CONFIG.COLORS.yellow, 1);
            this.graphics.fillCircle(0, 0, 25);
        } else if (this.bossType === 'frozen_titan') {
            const points = [];
            for (let i = 0; i < 8; i++) {
                const angle = i * Math.PI / 4;
                const r = i % 2 === 0 ? this.size / 2 : this.size / 3;
                points.push({ x: r * Math.cos(angle), y: r * Math.sin(angle) });
            }
            this.graphics.fillStyle(CONFIG.COLORS.cyan, 1);
            this.graphics.fillPoints(points, true);
            this.graphics.fillStyle(CONFIG.COLORS.white, 1);
            this.graphics.fillCircle(0, 0, 30);
        } else if (this.bossType === 'void_hydra') {
            for (let i = 0; i < 5; i++) {
                const angle = i * 2 * Math.PI / 5 + Date.now() * 0.001;
                const hx = 60 * Math.cos(angle);
                const hy = 60 * Math.sin(angle);
                this.graphics.fillStyle(CONFIG.COLORS.purple, 1);
                this.graphics.fillCircle(hx, hy, 25);
                this.graphics.fillStyle(CONFIG.COLORS.red, 1);
                this.graphics.fillCircle(hx, hy, 10);
            }
            this.graphics.fillStyle(CONFIG.COLORS.darkPurple, 1);
            this.graphics.fillCircle(0, 0, 50);
        } else {
            this.graphics.fillStyle(color, 1);
            this.graphics.fillCircle(0, 0, this.size / 2);
        }
    }
    
    _drawHealthBar() {
        this.healthBarGraphics.clear();
        
        const barWidth = 200;
        const barHeight = 15;
        const healthPct = this.health / this.maxHealth;
        
        const barX = CONFIG.SCREEN_WIDTH / 2 - barWidth / 2;
        const barY = 60;
        
        this.healthBarGraphics.fillStyle(0x28143c, 1);
        this.healthBarGraphics.fillRoundedRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4, 3);
        this.healthBarGraphics.fillStyle(CONFIG.COLORS.red, 1);
        this.healthBarGraphics.fillRoundedRect(barX, barY, barWidth, barHeight, 2);
        this.healthBarGraphics.fillStyle(this.rageMode ? CONFIG.COLORS.orange : CONFIG.COLORS.green, 1);
        this.healthBarGraphics.fillRoundedRect(barX, barY, barWidth * healthPct, barHeight, 2);
        this.healthBarGraphics.lineStyle(2, 0xffffff, 1);
        this.healthBarGraphics.strokeRoundedRect(barX, barY, barWidth, barHeight, 2);
    }
    
    getMinions() {
        return this.minions;
    }
    
    destroy() {
        if (this.healthBarGraphics) {
            this.healthBarGraphics.destroy();
        }
        for (const minion of this.minions) {
            minion.destroy();
        }
        super.destroy();
    }
}
