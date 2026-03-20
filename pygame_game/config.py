SCREEN_WIDTH = 1280
SCREEN_HEIGHT = 720
FPS = 60

PLAYER_SPEED = 5
PLAYER_MAX_HEALTH = 100
PLAYER_MAX_MANA = 100
MANA_REGEN_RATE = 0.5
MANA_REGEN_ON_HIT = 2

BLINK_DISTANCE = 150
BLINK_COOLDOWN = 3.0
BLINK_MANA_COST = 25

FIREBALL_SPEED = 12
FIREBALL_DAMAGE = 25
FIREBALL_MANA_COST = 10
FIREBALL_COOLDOWN = 0.3

SHIELD_DURATION = 2.0
SHIELD_MANA_COST = 30
SHIELD_COOLDOWN = 5.0
SHIELD_DAMAGE_REDUCTION = 0.7

CRYSTAL_MAX_HEALTH = 500

ENEMY_SPAWN_INTERVAL = 3.0
WAVE_INTERVAL = 30.0

COLORS = {
    'white': (255, 255, 255),
    'black': (0, 0, 0),
    'red': (255, 50, 50),
    'green': (50, 255, 50),
    'blue': (50, 150, 255),
    'purple': (150, 50, 255),
    'orange': (255, 150, 50),
    'cyan': (50, 255, 255),
    'yellow': (255, 255, 50),
    'dark_blue': (20, 30, 60),
    'dark_purple': (40, 20, 60),
    'dark_green': (20, 50, 30),
}

AREAS = {
    'forest': {
        'name': '宁静森林',
        'bg_color': (20, 60, 30),
        'enemy_types': ['shadow_bat', 'cursed_puppet'],
        'boss': 'corrupted_nature_lord'
    },
    'mountain': {
        'name': '寒风山脉',
        'bg_color': (40, 50, 70),
        'enemy_types': ['shadow_bat', 'cursed_puppet', 'ice_elemental'],
        'boss': 'frozen_titan'
    },
    'swamp': {
        'name': '遗忘沼泽',
        'bg_color': (30, 40, 35),
        'enemy_types': ['shadow_bat', 'cursed_puppet', 'poison_sprite'],
        'boss': 'void_hydra'
    }
}

ENEMY_STATS = {
    'shadow_bat': {
        'health': 30,
        'speed': 4,
        'damage': 10,
        'essence_drop': 5,
        'size': 20
    },
    'cursed_puppet': {
        'health': 80,
        'speed': 2,
        'damage': 20,
        'essence_drop': 15,
        'size': 40
    },
    'ice_elemental': {
        'health': 60,
        'speed': 3,
        'damage': 15,
        'essence_drop': 20,
        'size': 35
    },
    'poison_sprite': {
        'health': 50,
        'speed': 3.5,
        'damage': 12,
        'essence_drop': 18,
        'size': 30
    }
}

BOSS_STATS = {
    'corrupted_nature_lord': {
        'health': 500,
        'speed': 1.5,
        'damage': 30,
        'essence_drop': 100,
        'size': 120
    },
    'frozen_titan': {
        'health': 700,
        'speed': 1.2,
        'damage': 40,
        'essence_drop': 150,
        'size': 150
    },
    'void_hydra': {
        'health': 1000,
        'speed': 1.0,
        'damage': 50,
        'essence_drop': 200,
        'size': 180
    }
}
