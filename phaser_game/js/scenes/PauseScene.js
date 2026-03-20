class PauseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'PauseScene' });
    }
    
    create() {
        this.menuSelection = 0;
        this.menuOptions = ['继续游戏', '返回标题', '退出游戏'];
        
        this.add.rectangle(CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2, 
                          CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT, 0x000000, 0.7);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 200, '暂停', {
            fontSize: '64px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.menuTexts = [];
        for (let i = 0; i < this.menuOptions.length; i++) {
            const text = this.add.text(CONFIG.SCREEN_WIDTH / 2, 350 + i * 60, 
                this.menuOptions[i], {
                fontSize: '32px',
                fill: i === this.menuSelection ? '#ffff32' : '#ffffff'
            }).setOrigin(0.5);
            this.menuTexts.push(text);
        }
        
        this.input.keyboard.on('keydown-UP', () => this._changeSelection(-1));
        this.input.keyboard.on('keydown-DOWN', () => this._changeSelection(1));
        this.input.keyboard.on('keydown-W', () => this._changeSelection(-1));
        this.input.keyboard.on('keydown-S', () => this._changeSelection(1));
        this.input.keyboard.on('keydown-ENTER', () => this._selectOption());
        this.input.keyboard.on('keydown-ESC', () => this._resume());
        
        this.input.on('pointerdown', (pointer) => {
            for (let i = 0; i < this.menuTexts.length; i++) {
                const bounds = this.menuTexts[i].getBounds();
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
            this.menuTexts[i].setFill(i === this.menuSelection ? '#ffff32' : '#ffffff');
        }
    }
    
    _selectOption() {
        switch (this.menuSelection) {
            case 0:
                this._resume();
                break;
            case 1:
                this.scene.stop('GameScene');
                this.scene.start('MenuScene');
                break;
            case 2:
                window.close();
                break;
        }
    }
    
    _resume() {
        this.scene.resume('GameScene');
        this.scene.stop();
    }
}
