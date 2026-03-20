/**
 * UI场景 - 游戏界面
 */
class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }
    
    create(data) {
        this.gameScene = data.gameScene;
        
        // 创建UI元素
        this.createHUD();
        
        // 监听游戏状态变化
        this.events.on('update', this.update, this);
    }
    
    createHUD() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // 顶部 - 核心水晶生命值
        this.createCrystalHealthBar(width / 2, 30);
        
        // 顶部右侧 - 魔法精华
        this.essenceText = this.add.text(width - 150, 20, '0', {
            fontSize: '24px',
            fill: '#FFFFFF'
        });
        
        // 精华图标
        const essenceIcon = this.add.circle(width - 170, 32, 10, 0x00FFC8);
        essenceIcon.setStrokeStyle(2, 0xFFFFFF);
        
        // 左侧 - 法师状态
        this.createMageStatus(20, 20);
        
        // 底部 - 法术快捷栏
        this.createSpellBar(width / 2, height - 60);
        
        // 右侧 - 区域进度
        this.createRegionProgress(width - 200, 80);
        
        // 波次信息
        this.createWaveInfo(width - 200, 140);
    }
    
    createCrystalHealthBar(x, y) {
        // 宝石图标
        const gemPoints = [];
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i - Math.PI / 2;
            gemPoints.push({
                x: x - 150 + Math.cos(angle) * 10,
                y: y + Math.sin(angle) * 10
            });
        }
        this.add.polygon(0, 0, gemPoints, 0x00FFC8).setStrokeStyle(2, 0xFFFFFF);
        
        // 血条背景
        this.add.rectangle(x, y, 300, 25, 0x404040);
        
        // 血条
        this.crystalHealthBar = this.add.rectangle(x - 150, y, 300, 25, 0x00FF00);
        this.crystalHealthBar.setOrigin(0, 0.5);
        
        // 边框
        this.add.rectangle(x, y, 300, 25, 0xFFFFFF).setStrokeStyle(2, 0xFFFFFF);
        
        // 文字
        this.crystalHealthText = this.add.text(x, y, '1000/1000', {
            fontSize: '16px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
    }
    
    createMageStatus(x, y) {
        // 生命值条
        const heartX = x + 15;
        const heartY = y + 10;
        
        // 心形图标（简化为圆形）
        this.add.circle(heartX, heartY, 8, 0xFF0000);
        
        // 血条背景
        this.add.rectangle(x + 130, y + 10, 200, 20, 0x404040);
        
        // 血条
        this.healthBar = this.add.rectangle(x + 30, y + 10, 200, 20, 0x00FF00);
        this.healthBar.setOrigin(0, 0.5);
        
        // 边框
        this.add.rectangle(x + 130, y + 10, 200, 20, 0xFFFFFF).setStrokeStyle(2, 0xFFFFFF);
        
        // 法力值条
        this.add.circle(x + 15, y + 40, 8, 0x0000FF);
        this.add.rectangle(x + 130, y + 40, 200, 15, 0x404040);
        this.manaBar = this.add.rectangle(x + 30, y + 40, 200, 15, 0x0000FF);
        this.manaBar.setOrigin(0, 0.5);
        this.add.rectangle(x + 130, y + 40, 200, 15, 0xFFFFFF).setStrokeStyle(2, 0xFFFFFF);
        
        // 当前元素
        this.elementIcon = this.add.circle(x + 40, y + 75, 20, 0xFF6400);
        this.elementIcon.setStrokeStyle(2, 0xFFFFFF);
        this.elementText = this.add.text(x + 40, y + 75, 'F', {
            fontSize: '20px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
    }
    
    createSpellBar(x, y) {
        this.spellIcons = {};
        
        // 主法术（火球）
        this.createSpellIcon(x - 50, y, 'fireball', 'LMB', 0xFF6400);
        
        // 护盾
        this.createSpellIcon(x + 50, y, 'shield', 'RMB', 0x64FFC8);
        
        // 闪现
        this.createSpellIcon(x, y, 'dash', 'SHIFT', 0x00FFFF);
    }
    
    createSpellIcon(x, y, spellType, keyText, color) {
        const icon = this.add.circle(x, y, 20, color);
        icon.setStrokeStyle(3, 0xFFFFFF);
        
        // 快捷键
        this.add.text(x, y + 30, keyText, {
            fontSize: '12px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
        
        this.spellIcons[spellType] = icon;
    }
    
    createRegionProgress(x, y) {
        // 区域名称
        this.regionNameText = this.add.text(x, y, '宁静森林', {
            fontSize: '20px',
            fill: '#FFFFFF'
        });
        
        // 进度条
        y += 30;
        this.add.rectangle(x + 90, y, 180, 15, 0x404040);
        this.regionProgressBar = this.add.rectangle(x, y, 0, 15, 0x00FF00);
        this.regionProgressBar.setOrigin(0, 0.5);
        this.add.rectangle(x + 90, y, 180, 15, 0xFFFFFF).setStrokeStyle(2, 0xFFFFFF);
        
        // 进度文字
        this.regionProgressText = this.add.text(x + 90, y, '0%', {
            fontSize: '12px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
    }
    
    createWaveInfo(x, y) {
        this.waveText = this.add.text(x, y, '波次: 1', {
            fontSize: '18px',
            fill: '#FFFFFF'
        });
        
        this.enemyText = this.add.text(x, y + 25, '敌人: 0/5', {
            fontSize: '14px',
            fill: '#FFFFFF'
        });
        
        this.nextWaveText = this.add.text(x, y + 45, '', {
            fontSize: '14px',
            fill: '#FFFF00'
        });
    }
    
    update() {
        if (!this.gameScene || !this.gameScene.mage) return;
        
        const mage = this.gameScene.mage;
        const crystal = this.gameScene.crystal;
        const regionManager = this.gameScene.regionManager;
        const waveManager = this.gameScene.waveManager;
        
        // 更新水晶生命值
        const crystalHealthPct = crystal.health / crystal.maxHealth;
        this.crystalHealthBar.width = 300 * crystalHealthPct;
        this.crystalHealthBar.fillColor = crystalHealthPct > 0.6 ? 0x00FF00 : 
                                         crystalHealthPct > 0.3 ? 0xFFFF00 : 0xFF0000;
        this.crystalHealthText.setText(`${Math.floor(crystal.health)}/${crystal.maxHealth}`);
        
        // 更新精华
        this.essenceText.setText(mage.essence.toString());
        
        // 更新法师状态
        const healthPct = mage.health / mage.maxHealth;
        this.healthBar.width = 200 * healthPct;
        this.healthBar.fillColor = healthPct > 0.6 ? 0x00FF00 : 
                                  healthPct > 0.3 ? 0xFFFF00 : 0xFF0000;
        
        const manaPct = mage.mana / mage.maxMana;
        this.manaBar.width = 200 * manaPct;
        
        // 更新元素图标
        const elementColors = {
            fireball: 0xFF6400,
            iceSpike: 0x64C8FF,
            arcaneMissile: 0xC800FF
        };
        const elementLetters = {
            fireball: 'F',
            iceSpike: 'I',
            arcaneMissile: 'A'
        };
        this.elementIcon.fillColor = elementColors[mage.currentSpell];
        this.elementText.setText(elementLetters[mage.currentSpell]);
        
        // 更新区域进度
        this.regionNameText.setText(regionManager.getRegionName());
        const progress = regionManager.getRegionProgress();
        this.regionProgressBar.width = 180 * progress;
        this.regionProgressText.setText(`${Math.floor(progress * 100)}%`);
        
        // 更新波次信息
        const waveInfo = waveManager.getWaveInfo();
        this.waveText.setText(`波次: ${waveInfo.wave}`);
        this.enemyText.setText(`敌人: ${waveInfo.spawned}/${waveInfo.total}`);
        
        if (waveInfo.spawned >= waveInfo.total) {
            this.nextWaveText.setText(`下一波: ${waveInfo.nextWave.toFixed(1)}s`);
        } else {
            this.nextWaveText.setText('');
        }
        
        // 更新法术图标状态
        if (mage.shieldActive) {
            this.spellIcons.shield.setStrokeStyle(3, 0x00FF00);
        } else {
            this.spellIcons.shield.setStrokeStyle(3, 0xFFFFFF);
        }
        
        if (mage.dashCooldown > 0) {
            this.spellIcons.dash.setAlpha(0.5);
        } else {
            this.spellIcons.dash.setAlpha(1);
        }
        
        // 检查游戏状态
        if (this.gameScene.gameState.isState(this.gameScene.gameState.states.PAUSED)) {
            this.showPauseMenu();
        } else if (this.gameScene.gameState.isState(this.gameScene.gameState.states.GAME_OVER)) {
            this.showGameOver();
        } else if (this.gameScene.gameState.isState(this.gameScene.gameState.states.VICTORY)) {
            this.showVictory();
        } else {
            this.hideMenus();
        }
    }
    
    showPauseMenu() {
        if (this.pauseMenu) return;
        
        const width = this.scale.width;
        const height = this.scale.height;
        
        this.pauseMenu = this.add.container(0, 0);
        
        // 半透明背景
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);
        this.pauseMenu.add(overlay);
        
        // 标题
        const title = this.add.text(width / 2, height / 3, '游戏暂停', {
            fontSize: '36px',
            fill: '#FFFFFF'
        }).setOrigin(0.5);
        this.pauseMenu.add(title);
        
        // 选项
        const options = [
            { text: '继续游戏', action: () => {
                this.gameScene.gameState.changeState(this.gameScene.gameState.states.PLAYING);
                this.hideMenus();
            }},
            { text: '返回标题', action: () => {
                this.scene.stop('GameScene');
                this.scene.stop('UIScene');
                this.scene.start('TitleScene');
            }}
        ];
        
        let y = height / 2;
        options.forEach(option => {
            const text = this.add.text(width / 2, y, option.text, {
                fontSize: '24px',
                fill: '#FFFFFF'
            }).setOrigin(0.5).setInteractive();
            
            text.on('pointerover', () => text.setStyle({ fill: '#00FFC8' }));
            text.on('pointerout', () => text.setStyle({ fill: '#FFFFFF' }));
            text.on('pointerdown', option.action);
            
            this.pauseMenu.add(text);
            y += 50;
        });
    }
    
    showGameOver() {
        if (this.gameOverMenu) return;
        
        const width = this.scale.width;
        const height = this.scale.height;
        const stats = this.gameScene.gameState.stateData;
        
        this.gameOverMenu = this.add.container(0, 0);
        
        // 背景
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);
        this.gameOverMenu.add(overlay);
        
        // 标题
        const title = this.add.text(width / 2, height / 3, '游戏结束', {
            fontSize: '48px',
            fill: '#FF0000'
        }).setOrigin(0.5);
        this.gameOverMenu.add(title);
        
        // 统计
        const survivalTime = stats?.survivalTime || 0;
        const kills = stats?.kills || 0;
        
        const statsText = this.add.text(width / 2, height / 2, 
            `生存时间: ${Math.floor(survivalTime)}秒\n击败敌人: ${kills}`, {
            fontSize: '24px',
            fill: '#FFFFFF',
            align: 'center'
        }).setOrigin(0.5);
        this.gameOverMenu.add(statsText);
        
        // 重试按钮
        const retryText = this.add.text(width / 2, height - 150, '按 R 重试', {
            fontSize: '24px',
            fill: '#FFFF00'
        }).setOrigin(0.5);
        this.gameOverMenu.add(retryText);
    }
    
    showVictory() {
        if (this.victoryMenu) return;
        
        const width = this.scale.width;
        const height = this.scale.height;
        const stats = this.gameScene.gameState.stateData;
        
        this.victoryMenu = this.add.container(0, 0);
        
        // 背景
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);
        this.victoryMenu.add(overlay);
        
        // 标题
        const title = this.add.text(width / 2, height / 4, '胜利！', {
            fontSize: '64px',
            fill: '#FFD700'
        }).setOrigin(0.5);
        this.victoryMenu.add(title);
        
        // 称号
        const subtitle = this.add.text(width / 2, height / 4 + 70, '传奇守护者', {
            fontSize: '32px',
            fill: '#00FFC8'
        }).setOrigin(0.5);
        this.victoryMenu.add(subtitle);
        
        // 统计
        const time = stats?.time || 0;
        const kills = stats?.kills || 0;
        
        const statsText = this.add.text(width / 2, height / 2,
            `完成时间: ${Math.floor(time)}秒\n击败敌人: ${kills}`, {
            fontSize: '24px',
            fill: '#FFFFFF',
            align: 'center'
        }).setOrigin(0.5);
        this.victoryMenu.add(statsText);
        
        // 继续按钮
        const continueText = this.add.text(width / 2, height - 150, '按任意键继续', {
            fontSize: '24px',
            fill: '#FFFF00'
        }).setOrigin(0.5);
        this.victoryMenu.add(continueText);
    }
    
    hideMenus() {
        if (this.pauseMenu) {
            this.pauseMenu.destroy();
            this.pauseMenu = null;
        }
        if (this.gameOverMenu) {
            this.gameOverMenu.destroy();
            this.gameOverMenu = null;
        }
        if (this.victoryMenu) {
            this.victoryMenu.destroy();
            this.victoryMenu = null;
        }
    }
}
