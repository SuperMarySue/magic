class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }
    
    init(data) {
        this.survivalTime = data.survivalTime || 0;
        this.totalKills = data.totalKills || 0;
        this.essence = data.essence || 0;
    }
    
    create() {
        this.add.rectangle(CONFIG.SCREEN_WIDTH / 2, CONFIG.SCREEN_HEIGHT / 2, 
                          CONFIG.SCREEN_WIDTH, CONFIG.SCREEN_HEIGHT, CONFIG.COLORS.darkPurple);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 150, '游戏结束', {
            fontSize: '64px',
            fill: '#ff3232'
        }).setOrigin(0.5);
        
        const minutes = Math.floor(this.survivalTime / 60000);
        const seconds = Math.floor((this.survivalTime % 60000) / 1000);
        
        const stats = [
            `生存时间: ${minutes}分${seconds}秒`,
            `击杀敌人: ${this.totalKills}`,
            `魔法精华: ${this.essence}`
        ];
        
        for (let i = 0; i < stats.length; i++) {
            this.add.text(CONFIG.SCREEN_WIDTH / 2, 280 + i * 50, stats[i], {
                fontSize: '32px',
                fill: '#ffffff'
            }).setOrigin(0.5);
        }
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 500, '按 Enter 重试', {
            fontSize: '28px',
            fill: '#ffff32'
        }).setOrigin(0.5);
        
        this.add.text(CONFIG.SCREEN_WIDTH / 2, 560, '按 ESC 返回标题', {
            fontSize: '24px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.input.keyboard.on('keydown-ENTER', () => {
            this.scene.start('GameScene');
        });
        
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.start('MenuScene');
        });
    }
}
