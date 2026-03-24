"""
永恒守护者 - 游戏配置文件
"""
import pygame

# 屏幕设置
SCREEN_WIDTH = 1280
SCREEN_HEIGHT = 720
FPS = 60
TITLE = "永恒守护者 - Eternal Guardian"

# 颜色定义
COLORS = {
    'black': (0, 0, 0),
    'white': (255, 255, 255),
    'red': (255, 0, 0),
    'green': (0, 255, 0),
    'blue': (0, 0, 255),
    'yellow': (255, 255, 0),
    'purple': (128, 0, 128),
    'cyan': (0, 255, 255),
    'orange': (255, 165, 0),
    'gray': (128, 128, 128),
    'dark_gray': (64, 64, 64),
    'light_gray': (192, 192, 192),
    'gold': (255, 215, 0),
    'silver': (192, 192, 192),
    'bronze': (205, 127, 50),
    'fire': (255, 100, 0),
    'ice': (100, 200, 255),
    'arcane': (200, 0, 255),
    'shield': (100, 255, 200),
    'crystal': (0, 255, 200),
}

# 法师属性
MAGE = {
    'speed': 5,
    'health': 100,
    'max_health': 100,
    'mana': 100,
    'max_mana': 100,
    'mana_regen': 0.2,
    'size': 20,
    'color': COLORS['cyan'],
    'invincible_time': 1000,  # 毫秒
    'dash_distance': 150,
    'dash_cost': 20,
    'dash_cooldown': 2000,  # 毫秒
}

# 法术配置
SPELLS = {
    'fireball': {
        'name': '火球术',
        'damage': 25,
        'speed': 8,
        'size': 12,
        'color': COLORS['fire'],
        'mana_cost': 10,
        'cooldown': 300,
        'trail': True,
        'trail_color': (255, 150, 0),
        'lifetime': 2000,
    },
    'ice_spike': {
        'name': '冰锥术',
        'damage': 20,
        'speed': 10,
        'size': 8,
        'color': COLORS['ice'],
        'mana_cost': 12,
        'cooldown': 400,
        'slow_chance': 0.5,
        'slow_duration': 2000,
        'slow_factor': 0.5,
        'lifetime': 2000,
    },
    'arcane_missile': {
        'name': '奥术飞弹',
        'damage': 15,
        'speed': 12,
        'size': 6,
        'color': COLORS['arcane'],
        'mana_cost': 8,
        'cooldown': 200,
        'homing': True,
        'lifetime': 3000,
    },
    'shield': {
        'name': '魔法护盾',
        'mana_cost': 15,
        'drain_rate': 0.5,
        'damage_reduction': 0.75,
        'color': COLORS['shield'],
        'size': 35,
    },
}

# 敌人配置
ENEMIES = {
    'shadow_bat': {
        'name': '暗影蝠',
        'health': 20,
        'speed': 4,
        'damage': 10,
        'size': 15,
        'color': (80, 0, 120),
        'exp': 5,
        'detection_range': 200,
        'attack_range': 30,
    },
    'cursed_golem': {
        'name': '被诅咒的傀儡',
        'health': 80,
        'speed': 1.5,
        'damage': 25,
        'size': 35,
        'color': (100, 80, 60),
        'exp': 15,
        'detection_range': 300,
        'attack_range': 80,
        'attack_cooldown': 2000,
    },
    'elemental_lord': {
        'name': '元素领主',
        'health': 500,
        'speed': 2,
        'damage': 40,
        'size': 80,
        'color': (150, 0, 50),
        'exp': 100,
        'detection_range': 400,
        'attack_range': 150,
        'attack_cooldown': 1500,
        'summon_cooldown': 8000,
        'rage_threshold': 0.3,
        'rage_multiplier': 1.5,
    },
}

# 核心水晶配置
CRYSTAL = {
    'health': 1000,
    'max_health': 1000,
    'size': 60,
    'color': COLORS['crystal'],
    'glow_color': (0, 200, 150),
}

# 游戏区域配置
REGIONS = {
    'forest': {
        'name': '宁静森林',
        'width': 2400,
        'height': 1800,
        'bg_color': (20, 60, 20),
        'obstacle_color': (40, 100, 40),
        'weather': 'rain',
        'enemy_spawn_rate': 3000,
        'boss': False,
    },
    'mountain': {
        'name': '寒风山脉',
        'width': 2400,
        'height': 1800,
        'bg_color': (60, 70, 80),
        'obstacle_color': (100, 110, 120),
        'weather': 'snow',
        'enemy_spawn_rate': 2500,
        'boss': False,
    },
    'swamp': {
        'name': '遗忘沼泽',
        'width': 2400,
        'height': 1800,
        'bg_color': (30, 50, 30),
        'obstacle_color': (50, 70, 50),
        'weather': 'fog',
        'enemy_spawn_rate': 2000,
        'boss': True,
    },
}

# 粒子效果配置
PARTICLES = {
    'fire_trail': {
        'size': (2, 6),
        'lifetime': (300, 600),
        'colors': [(255, 100, 0), (255, 150, 0), (255, 200, 0)],
    },
    'ice_sparkle': {
        'size': (1, 4),
        'lifetime': (200, 500),
        'colors': [(200, 240, 255), (150, 220, 255), (100, 200, 255)],
    },
    'arcane_rune': {
        'size': (2, 5),
        'lifetime': (400, 800),
        'colors': [(200, 0, 255), (150, 0, 200), (100, 0, 150)],
    },
    'death_burst': {
        'size': (3, 8),
        'lifetime': (500, 1000),
        'colors': [(255, 255, 100), (255, 200, 50), (255, 150, 0)],
    },
    'essence': {
        'size': (4, 8),
        'lifetime': (1000, 2000),
        'colors': [(0, 255, 200), (0, 200, 150), (0, 150, 100)],
    },
    'shield_ripple': {
        'size': (2, 4),
        'lifetime': (200, 400),
        'colors': [(100, 255, 200), (50, 200, 150)],
    },
}

# UI配置
UI = {
    'health_bar_width': 200,
    'health_bar_height': 20,
    'mana_bar_width': 200,
    'mana_bar_height': 15,
    'crystal_bar_width': 300,
    'crystal_bar_height': 25,
    'font_size_small': 16,
    'font_size_normal': 24,
    'font_size_large': 36,
    'font_size_title': 48,
}

# 控制键位
# 注意：pygame.mouse.get_pressed() 返回的元组索引是 0（左键）, 1（中键）, 2（右键）
CONTROLS = {
    'up': [pygame.K_w, pygame.K_UP],
    'down': [pygame.K_s, pygame.K_DOWN],
    'left': [pygame.K_a, pygame.K_LEFT],
    'right': [pygame.K_d, pygame.K_RIGHT],
    'cast_main': 0,  # 鼠标左键 (get_pressed 索引)
    'cast_shield': 2,  # 鼠标右键 (get_pressed 索引)
    'dash': pygame.K_LSHIFT,
    'interact': pygame.K_e,
    'pause': pygame.K_ESCAPE,
    # 用于事件判断的按钮值
    'cast_main_button': pygame.BUTTON_LEFT,  # 鼠标左键 (事件值)
    'cast_shield_button': pygame.BUTTON_RIGHT,  # 鼠标右键 (事件值)
}
