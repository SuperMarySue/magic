class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }
    
    preload() {
        this.load.on('progress', (value) => {
            console.log(`Loading: ${Math.floor(value * 100)}%`);
        });
        
        this.load.on('complete', () => {
            console.log('Loading complete');
        });
    }
    
    create() {
        document.getElementById('loading').style.display = 'none';
        this.scene.start('MenuScene');
    }
}
