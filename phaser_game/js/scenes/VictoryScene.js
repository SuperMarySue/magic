class VictoryScene extends Phaser.Scene {
    constructor() {
        super({ key: 'VictoryScene' });
    }
    
    init(data) {
        this.gameTime = data.gameTime || 0;
        this.totalKills = data.totalKills || 0;
        this.essence = data.essence || 0;
    }
    
    create() {
        this.add.rectangle(CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2, 
                          CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT, CONFIG.COLORS.darkBlue);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 100, '胜利!', {
            fontSize: '72px',
            fill: '#ffff32'
        }).setOrigin(0.5);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 170, '传奇守护者', {
            fontSize: '36px',
            fill: '#32ffff'
        }).setOrigin(0.5);
        
        const minutes = Math.floor(this.gameTime / 60000);
        const seconds = Math.floor((this.gameTime % 60000) / 1000);
        
        const stats = [
            `总游戏时间: ${minutes}分${seconds}秒`,
            `总击杀数: ${this.totalKills}`,
            `收集魔法精华: ${this.essence}`,
            '净化区域: 3/3'
        ];
        
        for (let i = 0; i < stats.length; i++) {
            this.add.text(CONFIG.SCREEN_WIDTH / 2, 280 + i * 50, stats[i], {
                fontSize: '28px',
                fill: '#ffffff'
            }).setOrigin(0.5);
        }
        
        let rating = 'B';
        if (this.totalKills > 100) rating = 'S';
        else if (this.totalKills > 50) rating = 'A';
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 500, `评分: ${rating}`, {
            fontSize: '48px',
            fill: '#ffff32'
        }).setOrigin(0.5);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 600, '按 Enter 返回标题', {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.input.keyboard.on('keydown-ENTER', () => {
            this.scene.start('MenuScene');
        });
        
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.start('MenuScene');
        });
        
        this._createCelebrationParticles();
    }
    
    _createCelebrationParticles() {
        const colors = [0xffff32, 0x32ffff, 0xff3232, 0x32ff32, 0xff32ff];
        
        this.time.addEvent({
            delay: 100,
            callback: () => {
                const x = Math.random() * CONFIG.SCREEN_WIDTH;
                const y = Math.random() * CONFIG.SCREEN_HEIGHT;
                const color = colors[Math.floor(Math.random() * colors.length)];
                
                const particle = this.add.circle(x, y, 5, color);
                
                this.tweens.add({
                    targets: particle,
                    y: y + 50,
                    alpha: 0,
                    scale: 0,
                    duration: 1000,
                    onComplete: () => particle.destroy()
                });
            },
            loop: true
        });
    }
}
