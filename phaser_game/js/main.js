const config = {
    type: Phaser.AUTO,
    width: CONFIG.SCREEN_WIDTH,
    height: CONFIG.SCREEN_HEIGHT,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scene: [
        BootScene,
        MenuScene,
        GameScene,
        PauseScene,
        GameOverScene,
        VictoryScene
    ],
    input: {
        mouse: {
            target: null
        }
    }
};

window.onload = () => {
    new Phaser.Game(config);
};
