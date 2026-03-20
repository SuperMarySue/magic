/**
 * 标题场景
 */
class TitleScene extends Phaser.Scene {
    constructor() {
        super({ key: 'TitleScene' });
    }
    
    create() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // 背景
        this.add.rectangle(width / 2, height / 2, width, height, 0x000000);
        
        // 装饰性粒子效果
        this.createBackgroundEffects();
        
        // 标题
        const title = this.add.text(width / 2, height / 3, '永恒守护者', {
            fontSize: '64px',
            fill: '#00FFC8',
            fontFamily: 'Arial',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        
        // 标题发光效果
        this.tweens.add({
            targets: title,
            alpha: 0.7,
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
        
        this.add.text(width / 2, height / 3 + 70, 'Eternal Guardian', {
            fontSize: '28px',
            fill: '#FFFFFF',
            fontFamily: 'Arial'
        }).setOrigin(0.5);
        
        // 菜单选项
        const menuItems = [
            { text: '开始游戏', scene: 'GameScene' },
            { text: '游戏说明', action: 'showHelp' },
            { text: '设置', action: 'showSettings' }
        ];
        
        let y = height / 2;
        this.menuButtons = [];
        
        menuItems.forEach((item, index) => {
            const button = this.add.text(width / 2, y, item.text, {
                fontSize: '28px',
                fill: '#FFFFFF',
                fontFamily: 'Arial'
            }).setOrigin(0.5).setInteractive();
            
            button.on('pointerover', () => {
                button.setStyle({ fill: '#00FFC8' });
                button.setScale(1.1);
            });
            
            button.on('pointerout', () => {
                button.setStyle({ fill: '#FFFFFF' });
                button.setScale(1);
            });
            
            button.on('pointerdown', () => {
                if (item.scene) {
                    this.scene.start(item.scene);
                } else if (item.action) {
                    this[item.action]();
                }
            });
            
            this.menuButtons.push(button);
            y += 60;
        });
        
        // 版本信息
        this.add.text(width - 10, height - 10, 'v1.0.0', {
            fontSize: '12px',
            fill: '#666666'
        }).setOrigin(1);
        
        // 键盘事件
        this.input.keyboard.on('keydown-ENTER', () => {
            this.scene.start('GameScene');
        });
    }
    
    createBackgroundEffects() {
        // 创建背景魔法粒子
        const graphics = this.add.graphics();
        
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, this.scale.width);
            const y = Phaser.Math.Between(0, this.scale.height);
            const size = Phaser.Math.FloatBetween(1, 3);
            
            graphics.fillStyle(0x00FFC8, Phaser.Math.FloatBetween(0.1, 0.3));
            graphics.fillCircle(x, y, size);
        }
    }
    
    showHelp() {
        // 显示游戏说明
        const width = this.scale.width;
        const height = this.scale.height;
        
        // 遮罩
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);
        
        // 标题
        this.add.text(width / 2, 100, '游戏说明', {
            fontSize: '36px',
            fill: '#00FFC8'
        }).setOrigin(0.5);
        
        // 说明内容
        const helpText = `
控制:
• WASD / 方向键 - 移动
• 鼠标左键 - 施放法术
• 鼠标右键 - 魔法护盾
• Shift - 闪现
• E - 交互
• ESC - 暂停

目标:
保护核心水晶不被黑暗生物摧毁!
击败敌人收集魔法精华，强化你的法术。
净化三个被侵蚀的区域，完成永恒守护者的试炼。
        `;
        
        this.add.text(width / 2, height / 2, helpText, {
            fontSize: '18px',
            fill: '#FFFFFF',
            align: 'left',
            lineSpacing: 10
        }).setOrigin(0.5);
        
        // 返回按钮
        const backButton = this.add.text(width / 2, height - 100, '返回', {
            fontSize: '24px',
            fill: '#FFFFFF'
        }).setOrigin(0.5).setInteractive();
        
        backButton.on('pointerover', () => backButton.setStyle({ fill: '#00FFC8' }));
        backButton.on('pointerout', () => backButton.setStyle({ fill: '#FFFFFF' }));
        backButton.on('pointerdown', () => this.scene.restart());
    }
    
    showSettings() {
        // 显示设置界面
        const width = this.scale.width;
        const height = this.scale.height;
        
        // 遮罩
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);
        
        // 标题
        this.add.text(width / 2, 100, '设置', {
            fontSize: '36px',
            fill: '#00FFC8'
        }).setOrigin(0.5);
        
        // 返回按钮
        const backButton = this.add.text(width / 2, height - 100, '返回', {
            fontSize: '24px',
            fill: '#FFFFFF'
        }).setOrigin(0.5).setInteractive();
        
        backButton.on('pointerover', () => backButton.setStyle({ fill: '#00FFC8' }));
        backButton.on('pointerout', () => backButton.setStyle({ fill: '#FFFFFF' }));
        backButton.on('pointerdown', () => this.scene.restart());
    }
}
