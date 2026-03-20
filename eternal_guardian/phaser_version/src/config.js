/**
 * 永恒守护者 - Phaser版本配置文件
 */

const GameConfig = {
    // 屏幕设置
    width: 1280,
    height: 720,
    fps: 60,
    title: "永恒守护者 - Eternal Guardian",
    
    // 颜色定义
    colors: {
        black: 0x000000,
        white: 0xFFFFFF,
        red: 0xFF0000,
        green: 0x00FF00,
        blue: 0x0000FF,
        yellow: 0xFFFF00,
        purple: 0x800080,
        cyan: 0x00FFFF,
        orange: 0xFFA500,
        gray: 0x808080,
        darkGray: 0x404040,
        lightGray: 0xC0C0C0,
        gold: 0xFFD700,
        silver: 0xC0C0C0,
        bronze: 0xCD7F32,
        fire: 0xFF6400,
        ice: 0x64C8FF,
        arcane: 0xC800FF,
        shield: 0x64FFC8,
        crystal: 0x00FFC8,
    },
    
    // 法师属性
    mage: {
        speed: 300,
        health: 100,
        maxHealth: 100,
        mana: 100,
        maxMana: 100,
        manaRegen: 12,
        size: 20,
        color: 0x00FFFF,
        invincibleTime: 1000,
        dashDistance: 150,
        dashCost: 20,
        dashCooldown: 2000,
    },
    
    // 法术配置
    spells: {
        fireball: {
            name: '火球术',
            damage: 25,
            speed: 480,
            size: 12,
            color: 0xFF6400,
            manaCost: 10,
            cooldown: 300,
            trail: true,
            trailColor: 0xFF9600,
            lifetime: 2000,
        },
        iceSpike: {
            name: '冰锥术',
            damage: 20,
            speed: 600,
            size: 8,
            color: 0x64C8FF,
            manaCost: 12,
            cooldown: 400,
            slowChance: 0.5,
            slowDuration: 2000,
            slowFactor: 0.5,
            lifetime: 2000,
        },
        arcaneMissile: {
            name: '奥术飞弹',
            damage: 15,
            speed: 720,
            size: 6,
            color: 0xC800FF,
            manaCost: 8,
            cooldown: 200,
            homing: true,
            lifetime: 3000,
        },
        shield: {
            name: '魔法护盾',
            manaCost: 15,
            drainRate: 30,
            damageReduction: 0.75,
            color: 0x64FFC8,
            size: 35,
        },
    },
    
    // 敌人配置
    enemies: {
        shadowBat: {
            name: '暗影蝠',
            health: 20,
            speed: 240,
            damage: 10,
            size: 15,
            color: 0x500078,
            exp: 5,
            detectionRange: 200,
            attackRange: 30,
        },
        cursedGolem: {
            name: '被诅咒的傀儡',
            health: 80,
            speed: 90,
            damage: 25,
            size: 35,
            color: 0x64503C,
            exp: 15,
            detectionRange: 300,
            attackRange: 80,
            attackCooldown: 2000,
        },
        elementalLord: {
            name: '元素领主',
            health: 500,
            speed: 120,
            damage: 40,
            size: 80,
            color: 0x960032,
            exp: 100,
            detectionRange: 400,
            attackRange: 150,
            attackCooldown: 1500,
            summonCooldown: 8000,
            rageThreshold: 0.3,
            rageMultiplier: 1.5,
        },
    },
    
    // 核心水晶配置
    crystal: {
        health: 1000,
        maxHealth: 1000,
        size: 60,
        color: 0x00FFC8,
        glowColor: 0x00C896,
    },
    
    // 游戏区域配置
    regions: {
        forest: {
            name: '宁静森林',
            width: 2400,
            height: 1800,
            bgColor: 0x143C14,
            obstacleColor: 0x286428,
            weather: 'rain',
            enemySpawnRate: 3000,
            boss: false,
        },
        mountain: {
            name: '寒风山脉',
            width: 2400,
            height: 1800,
            bgColor: 0x3C4650,
            obstacleColor: 0x646E78,
            weather: 'snow',
            enemySpawnRate: 2500,
            boss: false,
        },
        swamp: {
            name: '遗忘沼泽',
            width: 2400,
            height: 1800,
            bgColor: 0x1E321E,
            obstacleColor: 0x324632,
            weather: 'fog',
            enemySpawnRate: 2000,
            boss: true,
        },
    },
    
    // 粒子效果配置
    particles: {
        fireTrail: {
            size: { min: 2, max: 6 },
            lifetime: { min: 300, max: 600 },
            colors: [0xFF6400, 0xFF9600, 0xFFC800],
        },
        iceSparkle: {
            size: { min: 1, max: 4 },
            lifetime: { min: 200, max: 500 },
            colors: [0xC8F0FF, 0x96DCFF, 0x64C8FF],
        },
        arcaneRune: {
            size: { min: 2, max: 5 },
            lifetime: { min: 400, max: 800 },
            colors: [0xC800FF, 0x9600C8, 0x640096],
        },
        deathBurst: {
            size: { min: 3, max: 8 },
            lifetime: { min: 500, max: 1000 },
            colors: [0xFFFF64, 0xFFC832, 0xFF9600],
        },
        essence: {
            size: { min: 4, max: 8 },
            lifetime: { min: 1000, max: 2000 },
            colors: [0x00FFC8, 0x00C896, 0x009664],
        },
        shieldRipple: {
            size: { min: 2, max: 4 },
            lifetime: { min: 200, max: 400 },
            colors: [0x64FFC8, 0x32C896],
        },
    },
    
    // UI配置
    ui: {
        healthBarWidth: 200,
        healthBarHeight: 20,
        manaBarWidth: 200,
        manaBarHeight: 15,
        crystalBarWidth: 300,
        crystalBarHeight: 25,
    },
    
    // 控制键位
    controls: {
        up: ['W', 'UP'],
        down: ['S', 'DOWN'],
        left: ['A', 'LEFT'],
        right: ['D', 'RIGHT'],
        dash: 'SHIFT',
        interact: 'E',
        pause: 'ESC',
        spell1: 'ONE',
        spell2: 'TWO',
        spell3: 'THREE',
    },
};

// 导出配置
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameConfig;
}
