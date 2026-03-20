"""
游戏状态管理 - 处理游戏的各种状态
"""
import pygame
from enum import Enum, auto


class GameState(Enum):
    """游戏状态枚举"""
    TITLE = auto()
    PLAYING = auto()
    PAUSED = auto()
    GAME_OVER = auto()
    VICTORY = auto()
    REGION_TRANSITION = auto()


class StateManager:
    """游戏状态管理器"""
    def __init__(self):
        self.current_state = GameState.TITLE
        self.previous_state = None
        self.state_data = {}
        
    def change_state(self, new_state, data=None):
        """切换游戏状态"""
        self.previous_state = self.current_state
        self.current_state = new_state
        if data:
            self.state_data = data
            
    def get_state(self):
        """获取当前状态"""
        return self.current_state
    
    def is_state(self, state):
        """检查是否为指定状态"""
        return self.current_state == state
    
    def return_to_previous(self):
        """返回上一个状态"""
        if self.previous_state:
            self.current_state, self.previous_state = self.previous_state, self.current_state


class RegionManager:
    """区域管理器 - 管理不同游戏区域"""
    def __init__(self):
        from config import REGIONS
        self.regions = REGIONS
        self.current_region = 'forest'
        self.regions_cleared = {
            'forest': False,
            'mountain': False,
            'swamp': False,
        }
        self.enemies_defeated = 0
        self.enemies_to_clear = 20  # 每个区域需要击败的敌人数量
        
    def get_current_region(self):
        """获取当前区域配置"""
        return self.regions[self.current_region]
    
    def get_region_progress(self):
        """获取当前区域进度"""
        return min(1.0, self.enemies_defeated / self.enemies_to_clear)
    
    def is_region_cleared(self):
        """检查当前区域是否已清理"""
        return self.enemies_defeated >= self.enemies_to_clear
    
    def defeat_enemy(self):
        """击败敌人"""
        self.enemies_defeated += 1
        
    def clear_current_region(self):
        """清理当前区域"""
        self.regions_cleared[self.current_region] = True
        
    def can_advance(self):
        """检查是否可以进入下一区域"""
        if self.current_region == 'forest':
            return self.regions_cleared['forest']
        elif self.current_region == 'mountain':
            return self.regions_cleared['mountain']
        return False
    
    def advance_region(self):
        """进入下一区域"""
        if self.current_region == 'forest':
            self.current_region = 'mountain'
        elif self.current_region == 'mountain':
            self.current_region = 'swamp'
        self.enemies_defeated = 0
        self.enemies_to_clear = 25 if self.current_region == 'mountain' else 30
        
    def get_region_name(self):
        """获取当前区域名称"""
        return self.regions[self.current_region]['name']


class WaveManager:
    """波次管理器 - 管理敌人波次"""
    def __init__(self):
        self.wave_number = 0
        self.wave_timer = 0
        self.wave_interval = 15000  # 15秒一波
        self.spawn_timer = 0
        self.spawn_interval = 2000  # 2秒生成一个敌人
        self.enemies_in_wave = 5
        self.enemies_spawned = 0
        self.active = False
        
    def start(self):
        """开始波次系统"""
        self.active = True
        self.wave_number = 1
        self._setup_wave()
        
    def _setup_wave(self):
        """设置当前波次"""
        self.enemies_in_wave = 5 + self.wave_number * 2
        self.enemies_spawned = 0
        self.spawn_interval = max(500, 2000 - self.wave_number * 100)
        
    def update(self, dt, spawn_callback):
        """更新波次系统"""
        if not self.active:
            return
            
        # 更新生成计时器
        self.spawn_timer += dt * 1000
        
        # 生成敌人
        if self.spawn_timer >= self.spawn_interval:
            if self.enemies_spawned < self.enemies_in_wave:
                spawn_callback()
                self.enemies_spawned += 1
                self.spawn_timer = 0
            else:
                # 波次结束，等待下一波
                self.wave_timer += dt * 1000
                if self.wave_timer >= self.wave_interval:
                    self.wave_number += 1
                    self._setup_wave()
                    self.wave_timer = 0
                    
    def get_wave_info(self):
        """获取波次信息"""
        return {
            'wave': self.wave_number,
            'spawned': self.enemies_spawned,
            'total': self.enemies_in_wave,
            'next_wave': max(0, self.wave_interval - self.wave_timer) / 1000
        }


class UpgradeManager:
    """升级管理器 - 管理玩家的永久升级"""
    def __init__(self):
        self.upgrades = {
            'health': {'level': 0, 'max_level': 5, 'cost': 10, 'value': 20},
            'mana': {'level': 0, 'max_level': 5, 'cost': 10, 'value': 20},
            'speed': {'level': 0, 'max_level': 5, 'cost': 15, 'value': 0.5},
            'fire_damage': {'level': 0, 'max_level': 5, 'cost': 20, 'value': 5},
            'ice_slow': {'level': 0, 'max_level': 3, 'cost': 25, 'value': 0.1},
            'arcane_homing': {'level': 0, 'max_level': 3, 'cost': 30, 'value': 0.05},
        }
        
    def can_upgrade(self, upgrade_type, essence):
        """检查是否可以升级"""
        if upgrade_type not in self.upgrades:
            return False
        upgrade = self.upgrades[upgrade_type]
        return upgrade['level'] < upgrade['max_level'] and essence >= upgrade['cost']
    
    def get_upgrade_cost(self, upgrade_type):
        """获取升级成本"""
        if upgrade_type not in self.upgrades:
            return 0
        return self.upgrades[upgrade_type]['cost']
    
    def purchase_upgrade(self, upgrade_type):
        """购买升级"""
        if upgrade_type not in self.upgrades:
            return 0
        upgrade = self.upgrades[upgrade_type]
        cost = upgrade['cost']
        upgrade['level'] += 1
        upgrade['cost'] = int(cost * 1.5)  # 成本递增
        return cost
    
    def get_upgrade_value(self, upgrade_type):
        """获取升级数值"""
        if upgrade_type not in self.upgrades:
            return 0
        upgrade = self.upgrades[upgrade_type]
        return upgrade['level'] * upgrade['value']
    
    def get_upgrade_info(self, upgrade_type):
        """获取升级信息"""
        if upgrade_type not in self.upgrades:
            return None
        upgrade = self.upgrades[upgrade_type]
        return {
            'level': upgrade['level'],
            'max_level': upgrade['max_level'],
            'cost': upgrade['cost'],
            'current_value': upgrade['level'] * upgrade['value'],
            'next_value': (upgrade['level'] + 1) * upgrade['value'] if upgrade['level'] < upgrade['max_level'] else None
        }
    
    def apply_upgrades(self, mage):
        """应用升级效果到法师"""
        # 生命值
        health_bonus = self.get_upgrade_value('health')
        mage.max_health = 100 + health_bonus
        mage.health = min(mage.health + health_bonus, mage.max_health)
        
        # 法力值
        mana_bonus = self.get_upgrade_value('mana')
        mage.max_mana = 100 + mana_bonus
        mage.mana = min(mage.mana + mana_bonus, mage.max_mana)
        
        # 速度
        speed_bonus = self.get_upgrade_value('speed')
        mage.speed = 5 + speed_bonus
        
        # 法术伤害
        fire_bonus = self.get_upgrade_value('fire_damage')
        from config import SPELLS
        SPELLS['fireball']['damage'] = 25 + fire_bonus


class SaveManager:
    """存档管理器"""
    def __init__(self):
        self.save_data = {
            'essence': 0,
            'upgrades': {},
            'unlocked_spells': ['fireball'],
            'regions_cleared': {},
            'best_time': 0,
            'total_kills': 0,
        }
        
    def save_game(self, mage, upgrade_manager, region_manager):
        """保存游戏"""
        self.save_data['essence'] = mage.essence
        self.save_data['upgrades'] = {
            name: data['level'] for name, data in upgrade_manager.upgrades.items()
        }
        self.save_data['unlocked_spells'] = [
            spell for spell, unlocked in mage.elemental_fragments.items() if unlocked
        ]
        self.save_data['regions_cleared'] = region_manager.regions_cleared.copy()
        
    def load_game(self, mage, upgrade_manager, region_manager):
        """加载游戏"""
        mage.essence = self.save_data['essence']
        
        for name, level in self.save_data['upgrades'].items():
            if name in upgrade_manager.upgrades:
                upgrade_manager.upgrades[name]['level'] = level
                
        for spell in self.save_data['unlocked_spells']:
            if spell in mage.elemental_fragments:
                mage.elemental_fragments[spell] = True
                
        region_manager.regions_cleared = self.save_data['regions_cleared'].copy()
