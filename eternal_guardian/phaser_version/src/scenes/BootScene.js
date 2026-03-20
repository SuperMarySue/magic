/**
 * 启动场景 - 加载资源
 */
class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }
    
    preload() {
        // 创建加载界面
        const width = this.scale.width;
        const height = this.scale.height;
        
        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, 0x000000);
        
        // 标题
        this.add.text(width / 2, height / 3, '永恒守护者', {
            fontSize: '48px',
            fill: '#00FFC8',
            fontFamily: 'Arial'
        }).setOrigin(0.5);
        
        this.add.text(width / 2, height / 3 + 60, 'Eternal Guardian', {
            fontSize: '24px',
            fill: '#FFFFFF',
            fontFamily: 'Arial'
        }).setOrigin(0.5);
        
        // 进度条背景
        const progressBar = this.add.rectangle(width / 2, height / 2, 400, 30, 0x404040);
        const progressFill = this.add.rectangle(width / 2 - 185, height / 2, 0, 20, 0x00FFC8);
        progressFill.setOrigin(0, 0.5);
        
        // 加载文本
        const loadingText = this.add.text(width / 2, height / 2 + 50, '加载中...', {
            fontSize: '18px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
        
        // 监听加载进度
        this.load.on('progress', (value) => {
            progressFill.width = 370 * value;
        });
        
        this.load.on('complete', () => {
            loadingText.setText('加载完成!');
        });
        
        // 这里可以加载外部资源
        // this.load.image('player', 'assets/images/player.png');
        // this.load.audio('bgm', 'assets/sounds/bgm.mp3');
    }
    
    create() {
        // 延迟切换到标题场景
        this.time.delayedCall(500, () => {
            this.scene.start('TitleScene');
        });
    }
}
