import Phaser from 'phaser';
import GameScene from './scenes/GameScene.js';
import MenuScene from './scenes/MenuScene.js';
import UIScene from './scenes/UIScene.js';

window.addEventListener('load', () => {
  const config = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    parent: 'game-container',
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 0 },
        debug: false
      }
    },
    scene: [MenuScene, GameScene, UIScene],
    pixelArt: false,
    antialias: true,
    backgroundColor: '#0a0a1a'
  };

  new Phaser.Game(config);
});
