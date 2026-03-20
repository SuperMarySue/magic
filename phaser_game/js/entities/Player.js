class Player extends Entity {
    constructor(scene, x, y) {
        super(scene, x, y);
        this.size = 40;
        
        this.maxHealth = CONFIG.PLAYER.MAX_HEALTH;
        this.health = this.maxHealth;
        this.maxMana = CONFIG.PLAYER.MAX_MANA;
        this.mana = this.maxMana;
        
        this.speed = CONFIG.PLAYER.SPEED;
        this.facingX = 0;
        this.facingY = 1;
        this.aimX = 0;
        this.aimY = 1;
        
        this.currentSpell = 'fireball';
        this.spellCooldowns = {
            fireball: 0,
            ice_shard: 0,
            arcane_missile: 0
        };
        
        this.blinkCooldown = 0;
        this.shieldCooldown = 0;
        this.shieldActive = false;
        this.shieldTimer = 0;
        this.shieldGraphics = null;
        
        this.invincible = false;
        this.invincibleTimer = 0;
        this.hitCooldown = 0;
        
        this.essence = 0;
        this.elementalFragments = { fire: true, ice: false, arcane: false };
        
        this.projectiles = [];
        
        this.stateMachine = new StateMachine('idle');
        this._setupStateTransitions();
        
        this._createGraphics();
    }
    
    _setupStateTransitions() {
        this.stateMachine.addTransition('idle', 'moving');
        this.stateMachine.addTransition('idle', 'casting');
        this.stateMachine.addTransition('idle', 'blinking');
        this.stateMachine.addTransition('idle', 'shielding');
        this.stateMachine.addTransition('idle', 'hit');
        
        this.stateMachine.addTransition('moving', 'idle');
        this.stateMachine.addTransition('moving', 'casting');
        this.stateMachine.addTransition('moving', 'blinking');
        this.stateMachine.addTransition('moving', 'shielding');
        this.stateMachine.addTransition('moving', 'hit');
        
        this.stateMachine.addTransition('casting', 'idle');
        this.stateMachine.addTransition('casting', 'moving');
        
        this.stateMachine.addTransition('blinking', 'idle');
        this.stateMachine.addTransition('shielding', 'idle');
        this.stateMachine.addTransition('hit', 'idle');
    }
    
    _createGraphics() {
        this.bodyGraphics = this.scene.add.graphics();
        this.add(this.bodyGraphics);
        
        this._drawBody();
    }
    
    _drawBody() {
        this.bodyGraphics.clear();
        
        this.bodyGraphics.fillStyle(0x3296ff, 1);
        this.bodyGraphics.fillCircle(0, -20, 15);
        
        this.bodyGraphics.fillStyle(0x9632ff, 1);
        this.bodyGraphics.fillEllipse(0, 5, 30, 40);
        
        this.bodyGraphics.fillStyle(0x9632ff, 1);
        this.bodyGraphics.fillTriangle(0, -50, -15, -25, 15, -25);
        this.bodyGraphics.fillStyle(0xffff32, 1);
        this.bodyGraphics.fillCircle(0, -50, 5);
        
        this.bodyGraphics.fillStyle(0xffffff, 1);
        this.bodyGraphics.fillCircle(-5, -22, 3);
        this.bodyGraphics.fillCircle(5, -22, 3);
        
        this.bodyGraphics.lineStyle(4, 0x8b5a2b);
        this.bodyGraphics.lineBetween(18, -5, 18, 20);
        this.bodyGraphics.fillStyle(0x32ffff, 1);
        this.bodyGraphics.fillCircle(18, -35, 8);
    }
    
    handleInput(keys, mousePos, mouseButtons) {
        if (this.stateMachine.isState('hit')) return;
        
        let dx = 0, dy = 0;
        if (keys.left || keys.a) dx -= 1;
        if (keys.right || keys.d) dx += 1;
        if (keys.up || keys.w) dy -= 1;
        if (keys.down || keys.s) dy += 1;
        
        if (dx !== 0 || dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
            this.facingX = dx;
            this.facingY = dy;
            
            if (!this.stateMachine.isState('blinking')) {
                this.x += dx * this.speed;
                this.y += dy * this.speed;
                this.stateMachine.changeState('moving');
            }
        } else {
            if (this.stateMachine.isState('moving')) {
                this.stateMachine.changeState('idle');
            }
        }
        
        const angle = Math.atan2(mousePos.y - this.y, mousePos.x - this.x);
        this.aimX = Math.cos(angle);
        this.aimY = Math.sin(angle);
        
        if (mouseButtons.left) {
            this.castSpell(this.aimX, this.aimY);
        }
        
        if (mouseButtons.right) {
            this.activateShield();
        }
    }
    
    handleBlink(keys) {
        if (keys.shift) {
            this.blink();
        }
    }
    
    blink() {
        if (this.blinkCooldown <= 0 && this.mana >= CONFIG.BLINK.MANA_COST) {
            if (this.facingX === 0 && this.facingY === 0) {
                this.facingY = 1;
            }
            
            this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.purple, 15, 4, 0.5);
            
            this.x += this.facingX * CONFIG.BLINK.DISTANCE;
            this.y += this.facingY * CONFIG.BLINK.DISTANCE;
            
            this.x = Math.max(20, Math.min(CONFIG.SCREEN_WIDTH - 20, this.x));
            this.y = Math.max(20, Math.min(CONFIG.SCREEN_HEIGHT - 20, this.y));
            
            this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.purple, 15, 4, 0.5);
            
            this.mana -= CONFIG.BLINK.MANA_COST;
            this.blinkCooldown = CONFIG.BLINK.COOLDOWN;
            this.invincible = true;
            this.invincibleTimer = 200;
            
            this.stateMachine.changeState('blinking');
        }
    }
    
    castSpell(dx, dy) {
        const spell = CONFIG.SPELLS[this.currentSpell];
        if (this.spellCooldowns[this.currentSpell] <= 0 && this.mana >= spell.manaCost) {
            this.mana -= spell.manaCost;
            this.spellCooldowns[this.currentSpell] = spell.cooldown;
            
            const projectile = new Projectile(this.scene, this.x, this.y, dx, dy, spell);
            this.projectiles.push(projectile);
            
            this.stateMachine.changeState('casting');
        }
    }
    
    activateShield() {
        if (this.shieldCooldown <= 0 && this.mana >= CONFIG.SHIELD.MANA_COST) {
            this.mana -= CONFIG.SHIELD.MANA_COST;
            this.shieldActive = true;
            this.shieldTimer = CONFIG.SHIELD.DURATION;
            this.shieldCooldown = CONFIG.SHIELD.COOLDOWN;
            
            this.shieldGraphics = this.scene.add.graphics();
            this.add(this.shieldGraphics);
            
            this.stateMachine.changeState('shielding');
        }
    }
    
    takeDamage(damage) {
        if (this.invincible) return 0;
        
        if (this.shieldActive) {
            damage = Math.floor(damage * (1 - CONFIG.SHIELD.DAMAGE_REDUCTION));
        }
        
        this.health -= damage;
        this.invincible = true;
        this.invincibleTimer = 1000;
        this.hitCooldown = 500;
        this.stateMachine.changeState('hit');
        
        this.scene.particleSystem.emit(this.x, this.y, CONFIG.COLORS.red, 10, 3, 0.4);
        
        if (this.health <= 0) {
            this.health = 0;
            this.stateMachine.changeState('dead');
        }
        
        return damage;
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    restoreMana(amount) {
        this.mana = Math.min(this.maxMana, this.mana + amount);
    }
    
    addEssence(amount) {
        this.essence += amount;
    }
    
    update(dt) {
        this.stateMachine.update(dt);
        
        if (this.mana < this.maxMana) {
            this.mana = Math.min(this.maxMana, this.mana + CONFIG.PLAYER.MANA_REGEN_RATE * dt * 10);
        }
        
        for (const spell in this.spellCooldowns) {
            if (this.spellCooldowns[spell] > 0) {
                this.spellCooldowns[spell] -= dt;
            }
        }
        
        if (this.blinkCooldown > 0) this.blinkCooldown -= dt;
        if (this.shieldCooldown > 0) this.shieldCooldown -= dt;
        
        if (this.shieldActive) {
            this.shieldTimer -= dt;
            if (this.shieldTimer <= 0) {
                this.shieldActive = false;
                if (this.shieldGraphics) {
                    this.shieldGraphics.destroy();
                    this.shieldGraphics = null;
                }
            } else {
                this._drawShield();
                this.mana -= CONFIG.SHIELD.MANA_COST * dt / CONFIG.SHIELD.DURATION;
                if (this.mana <= 0) {
                    this.mana = 0;
                    this.shieldActive = false;
                }
            }
        }
        
        if (this.invincible) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
            
            this.alpha = Math.sin(this.invincibleTimer * 0.05) > 0 ? 1 : 0.3;
        } else {
            this.alpha = 1;
        }
        
        if (this.hitCooldown > 0) this.hitCooldown -= dt;
        
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            this.projectiles[i].update(dt);
            if (!this.projectiles[i].active) {
                this.projectiles[i].destroy();
                this.projectiles.splice(i, 1);
            }
        }
        
        if (this.stateMachine.isState('casting') && this.stateMachine.getStateTime() > 150) {
            this.stateMachine.changeState('idle');
        }
        if (this.stateMachine.isState('blinking') && this.stateMachine.getStateTime() > 100) {
            this.stateMachine.changeState('idle');
        }
        if (this.stateMachine.isState('shielding') && !this.shieldActive) {
            this.stateMachine.changeState('idle');
        }
        if (this.stateMachine.isState('hit') && this.hitCooldown <= 0) {
            this.stateMachine.changeState('idle');
        }
    }
    
    _drawShield() {
        if (!this.shieldGraphics) return;
        
        this.shieldGraphics.clear();
        const pulse = Math.sin(Date.now() * 0.01) * 0.3 + 0.7;
        this.shieldGraphics.lineStyle(3, CONFIG.COLORS.cyan, pulse);
        this.shieldGraphics.strokeCircle(0, 0, 40);
        this.shieldGraphics.fillStyle(CONFIG.COLORS.cyan, 0.2 * pulse);
        this.shieldGraphics.fillCircle(0, 0, 38);
    }
    
    drawUI(scene) {
        const barWidth = 200;
        const barHeight = 20;
        let x = 20;
        let y = 20;
        
        const healthBg = scene.add.graphics();
        healthBg.fillStyle(0x28143c, 1);
        healthBg.fillRoundedRect(x - 2, y - 2, barWidth + 4, barHeight + 4, 3);
        healthBg.fillStyle(CONFIG.COLORS.red, 1);
        const healthWidth = barWidth * this.health / this.maxHealth;
        healthBg.fillRoundedRect(x, y, healthWidth, barHeight, 2);
        healthBg.lineStyle(2, 0xffffff, 1);
        healthBg.strokeRoundedRect(x, y, barWidth, barHeight, 2);
        
        const healthText = scene.add.text(x + barWidth / 2, y + barHeight / 2, 
            `${Math.floor(this.health)}/${this.maxHealth}`, {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        y += 30;
        const manaBg = scene.add.graphics();
        manaBg.fillStyle(0x28143c, 1);
        manaBg.fillRoundedRect(x - 2, y - 2, barWidth + 4, barHeight + 4, 3);
        manaBg.fillStyle(CONFIG.COLORS.blue, 1);
        const manaWidth = barWidth * this.mana / this.maxMana;
        manaBg.fillRoundedRect(x, y, manaWidth, barHeight, 2);
        manaBg.lineStyle(2, 0xffffff, 1);
        manaBg.strokeRoundedRect(x, y, barWidth, barHeight, 2);
        
        const manaText = scene.add.text(x + barWidth / 2, y + barHeight / 2, 
            `${Math.floor(this.mana)}/${this.maxMana}`, {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        y += 35;
        const essenceText = scene.add.text(x, y, `魔法精华: ${this.essence}`, {
            fontSize: '18px',
            fill: '#ffff32'
        });
        
        const spell = CONFIG.SPELLS[this.currentSpell];
        const spellX = CONFIG.SCREEN_WIDTH / 2;
        const spellY = CONFIG.SCREEN_HEIGHT - 60;
        
        const spellBg = scene.add.graphics();
        spellBg.fillStyle(0x28143c, 1);
        spellBg.fillCircle(spellX, spellY, 30);
        spellBg.fillStyle(spell.color, 1);
        spellBg.fillCircle(spellX, spellY, 25);
        
        const cooldownPct = this.spellCooldowns[this.currentSpell] / spell.cooldown;
        if (cooldownPct > 0) {
            spellBg.fillStyle(0x000000, 0.7);
            spellBg.slice(spellX, spellY, 25, -Math.PI / 2, 
                         -Math.PI / 2 + Math.PI * 2 * cooldownPct, true);
            spellBg.fillPath();
        }
        
        spellBg.lineStyle(2, 0xffffff, 1);
        spellBg.strokeCircle(spellX, spellY, 30);
        
        const spellNameText = scene.add.text(spellX, spellY + 40, spell.name, {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        const blinkX = spellX + 80;
        const blinkBg = scene.add.graphics();
        blinkBg.fillStyle(0x28143c, 1);
        blinkBg.fillCircle(blinkX, spellY, 30);
        blinkBg.fillStyle(this.blinkCooldown > 0 ? 0x141e3c : CONFIG.COLORS.purple, 1);
        blinkBg.fillCircle(blinkX, spellY, 25);
        blinkBg.lineStyle(2, 0xffffff, 1);
        blinkBg.strokeCircle(blinkX, spellY, 30);
        
        const blinkText = scene.add.text(blinkX, spellY + 40, '闪现', {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        const shieldX = spellX - 80;
        const shieldBg = scene.add.graphics();
        shieldBg.fillStyle(0x28143c, 1);
        shieldBg.fillCircle(shieldX, spellY, 30);
        shieldBg.fillStyle(this.shieldCooldown > 0 ? 0x141e3c : CONFIG.COLORS.cyan, 1);
        shieldBg.fillCircle(shieldX, spellY, 25);
        shieldBg.lineStyle(2, 0xffffff, 1);
        shieldBg.strokeCircle(shieldX, spellY, 30);
        
        const shieldText = scene.add.text(shieldX, spellY + 40, '护盾', {
            fontSize: '14px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        return {
            healthBg, healthText, manaBg, manaText, essenceText,
            spellBg, spellNameText, blinkBg, blinkText, shieldBg, shieldText
        };
    }
}
