class Enemy extends Entity {
    constructor(scene, x, y, enemyType) {
        super(scene, x, y);
        
        const stats = CONFIG.ENEMY_STATS[enemyType] || CONFIG.ENEMY_STATS.shadow_bat;
        
        this.enemyType = enemyType;
        this.maxHealth = stats.health;
        this.health = this.maxHealth;
        this.speed = stats.speed;
        this.damage = stats.damage;
        this.essenceDrop = stats.essenceDrop;
        this.size = stats.size;
        
        this.target = null;
        this.targetX = 0;
        this.targetY = 0;
        
        this.attackCooldown = 0;
        this.attackRange = this.size * 3;
        this.chaseRange = 300;
        this.wanderTimer = 0;
        this.wanderDirection = Math.random() * Math.PI * 2;
        
        this.hitFlash = 0;
        this.slowTimer = 0;
        this.slowAmount = 1;
        
        this.stateMachine = new StateMachine('wander');
        this._setupStateTransitions();
        
        this.graphics = scene.add.graphics();
        this.add(this.graphics);
        
        this._drawBody();
    }
    
    _setupStateTransitions() {
        this.stateMachine.addTransition('wander', 'chase');
        this.stateMachine.addTransition('wander', 'attack');
        this.stateMachine.addTransition('wander', 'flee');
        this.stateMachine.addTransition('wander', 'dead');
        
        this.stateMachine.addTransition('chase', 'wander');
        this.stateMachine.addTransition('chase', 'attack');
        this.stateMachine.addTransition('chase', 'flee');
        this.stateMachine.addTransition('chase', 'dead');
        
        this.stateMachine.addTransition('attack', 'chase');
        this.stateMachine.addTransition('attack', 'wander');
        this.stateMachine.addTransition('attack', 'dead');
        
        this.stateMachine.addTransition('flee', 'wander');
        this.stateMachine.addTransition('flee', 'dead');
    }
    
    _getColor() {
        const colors = {
            shadow_bat: CONFIG.COLORS.purple,
            cursed_puppet: CONFIG.COLORS.darkGreen,
            ice_elemental: CONFIG.COLORS.cyan,
            poison_sprite: CONFIG.COLORS.green
        };
        return colors[this.enemyType] || CONFIG.COLORS.red;
    }
    
    _drawBody() {
        this.graphics.clear();
        const color = this.hitFlash > 0 ? CONFIG.COLORS.white : this._getColor();
        
        if (this.enemyType === 'shadow_bat') {
            const wingOffset = Math.sin(Date.now() * 0.02) * 5;
            this.graphics.fillStyle(color, 1);
            this.graphics.fillEllipse(-10, -5 + wingOffset, 15, 20);
            this.graphics.fillEllipse(10, -5 - wingOffset, 15, 20);
            this.graphics.fillStyle(CONFIG.COLORS.darkPurple, 1);
            this.graphics.fillCircle(0, 0, 10);
            this.graphics.fillStyle(CONFIG.COLORS.red, 1);
            this.graphics.fillCircle(-3, -3, 3);
            this.graphics.fillCircle(3, -3, 3);
        } else if (this.enemyType === 'cursed_puppet') {
            this.graphics.fillStyle(color, 1);
            this.graphics.fillRect(-15, -20, 30, 40);
            this.graphics.fillStyle(CONFIG.COLORS.darkGreen, 1);
            this.graphics.fillCircle(0, -25, 12);
            this.graphics.fillStyle(CONFIG.COLORS.red, 1);
            this.graphics.fillCircle(-4, -27, 4);
            this.graphics.fillCircle(4, -27, 4);
            this.graphics.lineStyle(3, CONFIG.COLORS.darkGreen);
            this.graphics.lineBetween(-8, -15, -8, 15);
            this.graphics.lineBetween(8, -15, 8, 15);
        } else if (this.enemyType === 'ice_elemental') {
            const points = [];
            for (let i = 0; i < 6; i++) {
                const angle = i * Math.PI / 3 + Date.now() * 0.001;
                const r = i % 2 === 0 ? 18 : 12;
                points.push({ x: r * Math.cos(angle), y: r * Math.sin(angle) });
            }
            this.graphics.fillStyle(color, 1);
            this.graphics.fillPoints(points, true);
            this.graphics.fillStyle(CONFIG.COLORS.white, 1);
            this.graphics.fillCircle(0, 0, 8);
        } else if (this.enemyType === 'poison_sprite') {
            for (let i = 0; i < 3; i++) {
                const offset = i * 120 + Date.now() * 0.1;
                const bx = 10 * Math.cos(offset * Math.PI / 180);
                const by = 10 * Math.sin(offset * Math.PI / 180);
                this.graphics.fillStyle(color, 1);
                this.graphics.fillCircle(bx, by, 8);
            }
            this.graphics.fillStyle(CONFIG.COLORS.yellow, 1);
            this.graphics.fillCircle(0, 0, 6);
        } else {
            this.graphics.fillStyle(color, 1);
            this.graphics.fillCircle(0, 0, this.size / 2);
        }
        
        if (this.slowTimer > 0) {
            this.graphics.lineStyle(2, CONFIG.COLORS.cyan, 1);
            this.graphics.strokeCircle(0, 0, this.size / 2 + 5);
        }
    }
    
    setTarget(target) {
        this.target = target;
    }
    
    takeDamage(damage, isIce = false) {
        this.health -= damage;
        this.hitFlash = 200;
        
        if (isIce && Math.random() < 0.3) {
            this.slowTimer = 2000;
            this.slowAmount = 0.5;
        }
        
        this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.red, 5, 2, 0.3);
        
        if (this.health <= 0) {
            this.health = 0;
            this.stateMachine.changeState('dead');
            this._onDeath();
        }
        
        return damage;
    }
    
    _onDeath() {
        this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.yellow, 20, 5, 0.8);
        this.active = false;
        this.destroy();
    }
    
    update(dt) {
        if (!this.active) return;
        
        this.stateMachine.update(dt);
        
        if (this.hitFlash > 0) {
            this.hitFlash -= dt;
        }
        
        if (this.slowTimer > 0) {
            this.slowTimer -= dt;
            if (this.slowTimer <= 0) {
                this.slowAmount = 1;
            }
        }
        
        if (this.attackCooldown > 0) {
            this.attackCooldown -= dt;
        }
        
        const currentSpeed = this.speed * this.slowAmount;
        
        if (this.stateMachine.isState('dead')) return;
        
        if (this.target) {
            const distToTarget = this.distanceTo(this.target);
            
            if (this.health < this.maxHealth * 0.2 && Math.random() < 0.01) {
                this.stateMachine.changeState('flee');
            }
            
            if (this.stateMachine.isState('wander')) {
                this.wanderTimer -= dt;
                if (this.wanderTimer <= 0) {
                    this.wanderDirection = Math.random() * Math.PI * 2;
                    this.wanderTimer = 1000 + Math.random() * 2000;
                }
                
                this.vx = Math.cos(this.wanderDirection) * currentSpeed * 0.5;
                this.vy = Math.sin(this.wanderDirection) * currentSpeed * 0.5;
                this.x += this.vx * dt / 16;
                this.y += this.vy * dt / 16;
                
                if (distToTarget < this.chaseRange) {
                    this.stateMachine.changeState('chase');
                }
            } else if (this.stateMachine.isState('chase')) {
                if (distToTarget > this.chaseRange * 1.5) {
                    this.stateMachine.changeState('wander');
                } else if (distToTarget < this.attackRange) {
                    this.stateMachine.changeState('attack');
                } else {
                    const dx = this.target.x - this.x;
                    const dy = this.target.y - this.y;
                    const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
                    this.x += (dx / dist) * currentSpeed * dt / 16;
                    this.y += (dy / dist) * currentSpeed * dt / 16;
                }
            } else if (this.stateMachine.isState('attack')) {
                if (distToTarget > this.attackRange * 1.2) {
                    this.stateMachine.changeState('chase');
                } else if (this.attackCooldown <= 0) {
                    this._performAttack();
                    this.attackCooldown = 1000;
                }
            } else if (this.stateMachine.isState('flee')) {
                if (this.target) {
                    const dx = this.x - this.target.x;
                    const dy = this.y - this.target.y;
                    const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
                    this.x += (dx / dist) * currentSpeed * dt / 16;
                    this.y += (dy / dist) * currentSpeed * dt / 16;
                }
                
                if (distToTarget > this.chaseRange * 2) {
                    this.stateMachine.changeState('wander');
                }
            }
        }
        
        this.x = Math.max(this.size, Math.min(CONFIG.SCREEN_WIDTH - this.size, this.x));
        this.y = Math.max(this.size, Math.min(CONFIG.SCREEN_HEIGHT - this.size, this.y));
        
        this._drawBody();
    }
    
    _performAttack() {
        
    }
    
    drawHealthBar() {
        const barWidth = 30;
        const barHeight = 4;
        const healthPct = this.health / this.maxHealth;
        
        const graphics = this.scene.add.graphics();
        graphics.fillStyle(CONFIG.COLORS.red, 1);
        graphics.fillRect(-barWidth / 2, -this.size - 10, barWidth, barHeight);
        graphics.fillStyle(CONFIG.COLORS.green, 1);
        graphics.fillRect(-barWidth / 2, -this.size - 10, barWidth * healthPct, barHeight);
        
        this.scene.time.delayedCall(50, () => graphics.destroy());
    }
}
