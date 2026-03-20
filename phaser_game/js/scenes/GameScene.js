class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }
    
    init(data) {
        this.difficulty = data.difficulty || 'normal';
    }
    
    create() {
        this.backgroundGraphics = this.add.graphics();
        
        this.particleSystem = new ParticleSystem(this);
        
        this.player = new Player(this, CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2);
        this.crystal = new Crystal(this, CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT - 100);
        
        this.areas = ['forest', 'mountain', 'swamp'];
        this.currentAreaIndex = 0;
        this.currentArea = new Area(this, this.areas[0]);
        
        this.totalKills = 0;
        this.gameTime = 0;
        this.survivalTime = 0;
        
        this.transitioning = false;
        this.transitionAlpha = 0;
        this.transitionTarget = null;
        this.transitionGraphics = this.add.graphics();
        
        this.keys = {
            left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
            right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
            a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
            w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT)
        };
        
        this.input.keyboard.on('keydown-ESC', () => {
            if (!this.transitioning) {
                this.scene.pause();
                this.scene.launch('PauseScene');
            }
        });
        
        this.input.keyboard.on('keydown-ONE', () => {
            this.player.currentSpell = 'fireball';
        });
        this.input.keyboard.on('keydown-TWO', () => {
            if (this.player.elementalFragments.ice) {
                this.player.currentSpell = 'ice_shard';
            }
        });
        this.input.keyboard.on('keydown-THREE', () => {
            if (this.player.elementalFragments.arcane) {
                this.player.currentSpell = 'arcane_missile';
            }
        });
        
        this.uiElements = null;
    }
    
    update(time, delta) {
        if (this.transitioning) {
            this._handleTransition(delta);
            return;
        }
        
        this.gameTime += delta;
        this.survivalTime += delta;
        
        const keysState = {
            left: this.keys.left.isDown,
            right: this.keys.right.isDown,
            up: this.keys.up.isDown,
            down: this.keys.down.isDown,
            a: this.keys.a.isDown,
            s: this.keys.s.isDown,
            d: this.keys.d.isDown,
            w: this.keys.w.isDown,
            shift: this.keys.shift.isDown
        };
        
        const mousePos = {
            x: this.input.x,
            y: this.input.y
        };
        
        const mouseButtons = {
            left: this.input.activePointer.leftButtonDown(),
            right: this.input.activePointer.rightButtonDown()
        };
        
        this.player.handleInput(keysState, mousePos, mouseButtons);
        this.player.handleBlink(keysState);
        
        this.player.update(delta);
        this.crystal.update(delta);
        this.currentArea.update(delta, this.player, this.crystal);
        
        this.currentArea.checkCollisions(this.player, this.crystal);
        
        this.particleSystem.update(delta);
        
        this.totalKills += this.currentArea.enemiesKilled;
        this.currentArea.enemiesKilled = 0;
        
        if (this.crystal.isDestroyed() || this.player.health <= 0) {
            this.scene.start('GameOverScene', {
                survivalTime: this.survivalTime,
                totalKills: this.totalKills,
                essence: this.player.essence
            });
            return;
        }
        
        if (this.currentArea.isCleared()) {
            this.currentAreaIndex++;
            if (this.currentAreaIndex >= this.areas.length) {
                this.scene.start('VictoryScene', {
                    gameTime: this.gameTime,
                    totalKills: this.totalKills,
                    essence: this.player.essence
                });
            } else {
                this.transitioning = true;
                this.transitionAlpha = 0;
                this.transitionTarget = this.areas[this.currentAreaIndex];
            }
        }
        
        this._drawBackground();
        this._drawUI();
    }
    
    _drawBackground() {
        this.backgroundGraphics.clear();
        this.currentArea.drawBackground(this.backgroundGraphics);
        this.particleSystem.draw();
    }
    
    _drawUI() {
        if (this.uiElements) {
            for (const key in this.uiElements) {
                if (this.uiElements[key]) {
                    if (Array.isArray(this.uiElements[key])) {
                        this.uiElements[key].forEach(el => el.destroy());
                    } else {
                        this.uiElements[key].destroy();
                    }
                }
            }
        }
        
        this.uiElements = {};
        
        const playerUI = this.player.drawUI(this);
        Object.assign(this.uiElements, playerUI);
        
        const crystalUI = this.crystal.drawUI(this);
        Object.assign(this.uiElements, crystalUI);
        
        const areaUI = this.currentArea.drawUI(this);
        Object.assign(this.uiElements, areaUI);
    }
    
    _handleTransition(delta) {
        this.transitionAlpha += 5;
        
        this.transitionGraphics.clear();
        this.transitionGraphics.fillStyle(0x000000, this.transitionAlpha / 255);
        this.transitionGraphics.fillRect(0, 0, CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT);
        
        if (this.transitionAlpha >= 255 && this.transitionTarget) {
            this.currentArea = new Area(this, this.transitionTarget);
            this.transitionTarget = null;
        }
        
        if (this.transitionAlpha >= 255) {
            this.transitionAlpha -= 5;
            if (this.transitionAlpha <= 0) {
                this.transitioning = false;
                this.transitionAlpha = 0;
            }
        }
        
        if (this.transitionTarget) {
            const areaName = CONFIG.AREAS[this.transitionTarget].name;
            const text = this.add.text(CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2, 
                `进入: ${areaName}`, {
                fontSize: '48px',
                fill: '#ffffff'
            }).setOrigin(0.5);
            
            this.time.delayedCall(100, () => text.destroy());
        }
    }
}
