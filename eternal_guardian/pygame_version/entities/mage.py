"""
法师角色类 - 玩家控制的主角
"""
import pygame
import math
from config import MAGE, COLORS, SPELLS, CONTROLS


class Mage:
    """法师角色"""
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.vx = 0
        self.vy = 0
        self.speed = MAGE['speed']
        self.size = MAGE['size']
        
        # 生命值和法力值
        self.health = MAGE['health']
        self.max_health = MAGE['max_health']
        self.mana = MAGE['mana']
        self.max_mana = MAGE['max_mana']
        self.mana_regen = MAGE['mana_regen']
        
        # 状态
        self.state = 'normal'  # normal, dash, cast, shield, hit
        self.invincible = False
        self.invincible_timer = 0
        self.shield_active = False
        
        # 闪现
        self.dash_cooldown = 0
        self.dash_cooldown_max = MAGE['dash_cooldown']
        self.dash_timer = 0
        self.dash_duration = 200  # 毫秒
        
        # 法术
        self.current_spell = 'fireball'
        self.spell_cooldowns = {
            'fireball': 0,
            'ice_spike': 0,
            'arcane_missile': 0,
        }
        
        # 动画
        self.animation_frame = 0
        self.animation_timer = 0
        self.facing_angle = 0
        
        # 收集的资源
        self.essence = 0
        self.elemental_fragments = {
            'fire': True,  # 默认解锁
            'ice': False,
            'arcane': False,
        }
        
    def get_rect(self):
        """获取碰撞矩形"""
        return pygame.Rect(self.x - self.size, self.y - self.size, 
                          self.size * 2, self.size * 2)
    
    def get_center(self):
        """获取中心点"""
        return (self.x, self.y)
    
    def update(self, dt, keys, mouse_pos, mouse_buttons, obstacles, enemies, particle_system):
        """更新法师状态"""
        # 更新无敌时间
        if self.invincible:
            self.invincible_timer -= dt * 1000
            if self.invincible_timer <= 0:
                self.invincible = False
                
        # 更新冷却
        if self.dash_cooldown > 0:
            self.dash_cooldown -= dt * 1000
        for spell in self.spell_cooldowns:
            if self.spell_cooldowns[spell] > 0:
                self.spell_cooldowns[spell] -= dt * 1000
                
        # 状态机
        if self.state == 'dash':
            self._update_dash(dt, obstacles)
        elif self.state == 'hit':
            self._update_hit(dt)
        else:
            self._update_normal(dt, keys, mouse_pos, mouse_buttons, obstacles, enemies, particle_system)
            
        # 恢复法力
        if not self.shield_active:
            self.mana = min(self.max_mana, self.mana + self.mana_regen * dt * 60)
        else:
            # 护盾持续消耗法力
            self.mana -= SPELLS['shield']['drain_rate'] * dt * 60
            if self.mana <= 0:
                self.shield_active = False
                self.mana = 0
                
    def _update_normal(self, dt, keys, mouse_pos, mouse_buttons, obstacles, enemies, particle_system):
        """正常状态更新"""
        # 计算移动方向
        dx = 0
        dy = 0
        
        if any(keys[key] for key in CONTROLS['left']):
            dx -= 1
        if any(keys[key] for key in CONTROLS['right']):
            dx += 1
        if any(keys[key] for key in CONTROLS['up']):
            dy -= 1
        if any(keys[key] for key in CONTROLS['down']):
            dy += 1
            
        # 归一化移动向量
        if dx != 0 or dy != 0:
            length = math.sqrt(dx * dx + dy * dy)
            dx /= length
            dy /= length
            
        # 更新位置
        new_x = self.x + dx * self.speed
        new_y = self.y + dy * self.speed
        
        # 碰撞检测
        if not self._check_obstacle_collision(new_x, self.y, obstacles):
            self.x = new_x
        if not self._check_obstacle_collision(self.x, new_y, obstacles):
            self.y = new_y
            
        # 更新朝向
        if dx != 0 or dy != 0:
            self.facing_angle = math.atan2(dy, dx)
            
        # 处理输入
        self._handle_input(keys, mouse_pos, mouse_buttons, particle_system)
        
    def _handle_input(self, keys, mouse_pos, mouse_buttons, particle_system):
        """处理玩家输入"""
        # 闪现
        if keys[CONTROLS['dash']] and self.dash_cooldown <= 0:
            self._start_dash()
            
        # 护盾
        if mouse_buttons[CONTROLS['cast_shield']]:
            if self.mana >= SPELLS['shield']['mana_cost']:
                self.shield_active = True
            else:
                self.shield_active = False
        else:
            self.shield_active = False
            
    def _start_dash(self):
        """开始闪现"""
        if self.mana < MAGE['dash_cost']:
            return
            
        self.mana -= MAGE['dash_cost']
        self.state = 'dash'
        self.dash_timer = self.dash_duration
        self.dash_cooldown = self.dash_cooldown_max
        self.invincible = True
        
        # 计算闪现方向
        dash_vx = math.cos(self.facing_angle) * MAGE['dash_distance'] / (self.dash_duration / 1000)
        dash_vy = math.sin(self.facing_angle) * MAGE['dash_distance'] / (self.dash_duration / 1000)
        
        self.vx = dash_vx
        self.vy = dash_vy
        
    def _update_dash(self, dt, obstacles):
        """更新闪现状态"""
        self.dash_timer -= dt * 1000
        
        # 移动
        new_x = self.x + self.vx * dt
        new_y = self.y + self.vy * dt
        
        if not self._check_obstacle_collision(new_x, self.y, obstacles):
            self.x = new_x
        if not self._check_obstacle_collision(self.x, new_y, obstacles):
            self.y = new_y
            
        # 结束闪现
        if self.dash_timer <= 0:
            self.state = 'normal'
            self.invincible = False
            self.vx = 0
            self.vy = 0
            
    def _update_hit(self, dt):
        """更新受击状态"""
        # 受击动画结束后恢复正常
        if not self.invincible:
            self.state = 'normal'
            
    def _check_obstacle_collision(self, x, y, obstacles):
        """检查与障碍物的碰撞"""
        test_rect = pygame.Rect(x - self.size, y - self.size, 
                               self.size * 2, self.size * 2)
        for obstacle in obstacles:
            if test_rect.colliderect(obstacle):
                return True
        return False
    
    def take_damage(self, damage, knockback_x=0, knockback_y=0):
        """受到伤害"""
        if self.invincible:
            return False
            
        # 护盾减伤
        if self.shield_active:
            damage *= (1 - SPELLS['shield']['damage_reduction'])
            
        self.health -= damage
        self.state = 'hit'
        self.invincible = True
        self.invincible_timer = MAGE['invincible_time']
        
        # 击退
        self.x += knockback_x
        self.y += knockback_y
        
        return True
    
    def cast_spell(self, target_x, target_y, enemies):
        """施放法术"""
        if self.current_spell not in self.spell_cooldowns:
            return None
            
        if self.spell_cooldowns[self.current_spell] > 0:
            return None
            
        spell_config = SPELLS[self.current_spell]
        if self.mana < spell_config['mana_cost']:
            return None
            
        self.mana -= spell_config['mana_cost']
        self.spell_cooldowns[self.current_spell] = spell_config['cooldown']
        
        # 创建法术投射物
        from entities.spell import SpellProjectile
        spell = SpellProjectile(
            self.x, self.y, 
            target_x, target_y,
            self.current_spell
        )
        
        return spell
    
    def collect_essence(self, amount):
        """收集魔法精华"""
        self.essence += amount
        
    def collect_elemental_fragment(self, element_type):
        """收集元素碎片"""
        if element_type in self.elemental_fragments:
            self.elemental_fragments[element_type] = True
            
    def switch_spell(self, spell_name):
        """切换法术"""
        if spell_name in self.spell_cooldowns:
            element = None
            if spell_name == 'fireball':
                element = 'fire'
            elif spell_name == 'ice_spike':
                element = 'ice'
            elif spell_name == 'arcane_missile':
                element = 'arcane'
                
            if element and self.elemental_fragments.get(element, False):
                self.current_spell = spell_name
                
    def heal(self, amount):
        """恢复生命值"""
        self.health = min(self.max_health, self.health + amount)
        
    def restore_mana(self, amount):
        """恢复法力值"""
        self.mana = min(self.max_mana, self.mana + amount)
        
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制法师"""
        screen_x = int(self.x - camera_x)
        screen_y = int(self.y - camera_y)
        
        # 无敌时闪烁效果
        if self.invincible and int(pygame.time.get_ticks() / 100) % 2 == 0:
            return
            
        # 绘制护盾
        if self.shield_active:
            shield_config = SPELLS['shield']
            shield_surface = pygame.Surface((shield_config['size'] * 2, shield_config['size'] * 2), pygame.SRCALPHA)
            pygame.draw.circle(shield_surface, (*shield_config['color'][:3], 100), 
                             (shield_config['size'], shield_config['size']), shield_config['size'])
            pygame.draw.circle(shield_surface, (*shield_config['color'][:3], 200), 
                             (shield_config['size'], shield_config['size']), shield_config['size'], 3)
            surface.blit(shield_surface, (screen_x - shield_config['size'], screen_y - shield_config['size']))
            
        # 绘制法师主体
        pygame.draw.circle(surface, MAGE['color'], (screen_x, screen_y), self.size)
        pygame.draw.circle(surface, COLORS['white'], (screen_x, screen_y), self.size - 2)
        pygame.draw.circle(surface, MAGE['color'], (screen_x, screen_y), self.size - 5)
        
        # 绘制朝向指示器
        indicator_x = screen_x + math.cos(self.facing_angle) * (self.size + 5)
        indicator_y = screen_y + math.sin(self.facing_angle) * (self.size + 5)
        pygame.draw.circle(surface, COLORS['yellow'], (int(indicator_x), int(indicator_y)), 4)
        
        # 绘制闪现拖尾效果
        if self.state == 'dash':
            for i in range(3):
                trail_x = screen_x - self.vx * 0.1 * (i + 1) * 10
                trail_y = screen_y - self.vy * 0.1 * (i + 1) * 10
                alpha = 150 - i * 40
                trail_surface = pygame.Surface((self.size * 2, self.size * 2), pygame.SRCALPHA)
                pygame.draw.circle(trail_surface, (*MAGE['color'][:3], alpha), 
                                 (self.size, self.size), self.size - i * 3)
                surface.blit(trail_surface, (int(trail_x - self.size), int(trail_y - self.size)))
