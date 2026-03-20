class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }
    
    create() {
        this.menuSelection = 0;
        this.menuOptions = ['开始游戏', '选择难度', '设置', '退出'];
        this.difficulty = 'normal';
        
        this.add.rectangle(CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2, 
                          CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT, CONFIG.COLORS.darkPurple);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 150, '永恒守护者', {
            fontSize: '64px',
            fill: '#32ffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 220, 'Eternal Guardian', {
            fontSize: '36px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.menuTexts = [];
        for (let i = 0; i < this.menuOptions.length; i++) {
            const text = this.add.text(CONFIG.SCREEN_WIDTH / 2, 350 + i * 60, 
                i === 1 ? `${this.menuOptions[i]} (${this.difficulty})` : this.menuOptions[i], {
                fontSize: '32px',
                fill: i === this.menuSelection ? '#ffff32' : '#ffffff'
            }).setOrigin(0.5);
            this.menuTexts.push(text);
        }
        
        const controls = [
            'WASD/方向键 - 移动',
            '鼠标左键 - 发射法术',
            '鼠标右键 - 护盾',
            'Shift - 闪现',
            'ESC - 暂停'
        ];
        
        for (let i = 0; i < controls.length; i++) {
            this.add.text(50, CONFIG.SCREEN_HEIGHT - 180 + i * 30, controls[i], {
                fontSize: '18px',
                fill: '#ffffff'
            });
        }
        
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            enter: Phaser.Input.Keyboard.KeyCodes.ENTER
        });
        
        this.input.keyboard.on('keydown-UP', () => this._changeSelection(-1));
        this.input.keyboard.on('keydown-DOWN', () => this._changeSelection(1));
        this.input.keyboard.on('keydown-W', () => this._changeSelection(-1));
        this.input.keyboard.on('keydown-S', () => this._changeSelection(1));
        this.input.keyboard.on('keydown-ENTER', () => this._selectOption());
        
        this.input.on('pointerdown', (pointer) => {
            for (let i = 0; i < this.menuTexts.length; i++) {
                const text = this.menuTexts[i];
                const bounds = text.getBounds();
                if (bounds.contains(pointer.x, pointer.y)) {
                    this.menuSelection = i;
                    this._updateMenuColors();
                    this._selectOption();
                    break;
                }
            }
        });
    }
    
    _changeSelection(delta) {
        this.menuSelection = (this.menuSelection + delta + this.menuOptions.length) % this.menuOptions.length;
        this._updateMenuColors();
    }
    
    _updateMenuColors() {
        for (let i = 0; i < this.menuTexts.length; i++) {
            const text = i === 1 ? `${this.menuOptions[i]} (${this.difficulty})` : this.menuOptions[i];
            this.menuTexts[i].setText(text);
            this.menuTexts[i].setFill(i === this.menuSelection ? '#ffff32' : '#ffffff');
        }
    }
    
    _selectOption() {
        switch (this.menuSelection) {
            case 0:
                this.scene.start('GameScene', { difficulty: this.difficulty });
                break;
            case 1:
                if (this.difficulty === 'easy') {
                    this.difficulty = 'normal';
                } else if (this.difficulty === 'normal') {
                    this.difficulty = 'hard';
                } else {
                    this.difficulty = 'easy';
                }
                this._updateMenuColors();
                break;
            case 2:
                break;
            case 3:
                window.close();
                break;
        }
    }
}
