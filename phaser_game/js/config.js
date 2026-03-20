const CONFIG = {
    SCREEN_WIDTH: 1280,
    SCREEN_HEIGHT: 720,
    
    PLAYER: {
        SPEED: 5,
        MAX_HEALTH: 100,
        MAX_MANA: 100,
        MANA_REGEN_RATE: 0.5,
        MANA_REGEN_ON_HIT: 2
    },
    
    BLINK: {
        DISTANCE: 150,
        COOLDOWN: 3000,
        MANA_COST: 25
    },
    
    SPELLS: {
        fireball: {
            name: '火球术',
            damage: 25,
            speed: 12,
            manaCost: 10,
            cooldown: 300,
            color: 0xff9933,
            size: 12
        },
        ice_shard: {
            name: '冰锥',
            damage: 20,
            speed: 14,
            manaCost: 12,
            cooldown: 400,
            color: 0x33ffff,
            size: 8
        },
        arcane_missile: {
            name: '奥术飞弹',
            damage: 15,
            speed: 16,
            manaCost: 8,
            cooldown: 200,
            color: 0x9933ff,
            size: 6
        }
    },
    
    SHIELD: {
        DURATION: 2000,
        MANA_COST: 30,
        COOLDOWN: 5000,
        DAMAGE_REDUCTION: 0.7
    },
    
    CRYSTAL: {
        MAX_HEALTH: 500
    },
    
    ENEMY_SPAWN_INTERVAL: 3000,
    WAVE_INTERVAL: 30000,
    
    COLORS: {
        white: 0xffffff,
        black: 0x000000,
        red: 0xff3232,
        green: 0x32ff32,
        blue: 0x3296ff,
        purple: 0x9632ff,
        orange: 0xff9632,
        cyan: 0x32ffff,
        yellow: 0xffff32,
        darkBlue: 0x141e3c,
        darkPurple: 0x28143c,
        darkGreen: 0x14321e
    },
    
    AREAS: {
        forest: {
            name: '宁静森林',
            bgColor: 0x143c1e,
            enemyTypes: ['shadow_bat', 'cursed_puppet'],
            boss: 'corrupted_nature_lord'
        },
        mountain: {
            name: '寒风山脉',
            bgColor: 0x283246,
            enemyTypes: ['shadow_bat', 'cursed_puppet', 'ice_elemental'],
            boss: 'frozen_titan'
        },
        swamp: {
            name: '遗忘沼泽',
            bgColor: 0x1e2820,
            enemyTypes: ['shadow_bat', 'cursed_puppet', 'poison_sprite'],
            boss: 'void_hydra'
        }
    },
    
    ENEMY_STATS: {
        shadow_bat: {
            health: 30,
            speed: 4,
            damage: 10,
            essenceDrop: 5,
            size: 20
        },
        cursed_puppet: {
            health: 80,
            speed: 2,
            damage: 20,
            essenceDrop: 15,
            size: 40
        },
        ice_elemental: {
            health: 60,
            speed: 3,
            damage: 15,
            essenceDrop: 20,
            size: 35
        },
        poison_sprite: {
            health: 50,
            speed: 3.5,
            damage: 12,
            essenceDrop: 18,
            size: 30
        }
    },
    
    BOSS_STATS: {
        corrupted_nature_lord: {
            name: '被腐蚀的自然领主',
            health: 500,
            speed: 1.5,
            damage: 30,
            essenceDrop: 100,
            size: 120
        },
        frozen_titan: {
            name: '冰霜泰坦',
            health: 700,
            speed: 1.2,
            damage: 40,
            essenceDrop: 150,
            size: 150
        },
        void_hydra: {
            name: '虚空九头蛇',
            health: 1000,
            speed: 1.0,
            damage: 50,
            essenceDrop: 200,
            size: 180
        }
    }
};
