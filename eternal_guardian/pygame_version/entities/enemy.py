"""
敌人系统 - 各种邪恶生物
"""
import pygame
import math
import random
from config import ENEMIES, COLORS


class Enemy:
    """基础敌人类"""
    def __init__(self, x, y, enemy_type):
        self.x = x
        self.y = y
        self.type = enemy_type
        self.config = ENEMIES[enemy_type]
        
        self.health = self.config['health']
        self.max_health = self.config['health']
        self.speed = self.config['speed']
        self.damage = self.config['damage']
        self.size = self.config['size']
        self.color = self.config['color']
        self.exp = self.config['exp']
        
        # AI状态: wander, chase, attack, flee
        self.state = 'wander'
        self.alive = True
        
        # 移动
        self.vx = 0
        self.vy = 0
        self.wander_target = None
        self.wander_timer = 0
        
        # 攻击
        self.attack_timer = 0
        self.attack_cooldown = self.config.get('attack_cooldown', 1000)
        self.attack_range = self.config['attack_range']
        self.detection_range = self.config['detection_range']
        
        # 状态效果
        self.slowed = False
        self.slow_timer = 0
        self.slow_factor = 1.0
        
        # 动画
        self.animation_frame = 0
        self.animation_timer = 0
        self.facing_angle = 0
        
        # 狂暴状态（首领用）
        self.rage_mode = False
        
    def get_rect(self):
        """获取碰撞矩形"""
        return pygame.Rect(self.x - self.size, self.y - self.size,
                          self.size * 2, self.size * 2)
    
    def get_center(self):
        """获取中心点"""
        return (self.x, self.y)
    
    def update(self, dt, mage, crystal, obstacles, other_enemies):
        """更新敌人状态"""
        if not self.alive:
            return
            
        # 更新状态效果
        if self.slowed:
            self.slow_timer -= dt * 1000
            if self.slow_timer <= 0:
                self.slowed = False
                self.slow_factor = 1.0
                
        # 更新攻击冷却
        if self.attack_timer > 0:
            self.attack_timer -= dt * 1000
            
        # AI状态机
        if self.state == 'wander':
            self._update_wander(dt, mage, crystal, obstacles)
        elif self.state == 'chase':
            self._update_chase(dt, mage, obstacles)
        elif self.state == 'attack':
            self._update_attack(dt, mage)
        elif self.state == 'flee':
            self._update_flee(dt, mage, obstacles)
            
        # 分离行为（避免重叠）
        self._separate_from_others(other_enemies)
        
        # 更新位置
        current_speed = self.speed * self.slow_factor
        self.x += self.vx * current_speed * dt * 60
        self.y += self.vy * current_speed * dt * 60
        
        # 更新朝向
        if self.vx != 0 or self.vy != 0:
            self.facing_angle = math.atan2(self.vy, self.vx)
            
    def _update_wander(self, dt, mage, crystal, obstacles):
        """游荡状态"""
        # 检测玩家
        dist_to_mage = math.sqrt((mage.x - self.x)**2 + (mage.y - self.y)**2)
        if dist_to_mage < self.detection_range:
            self.state = 'chase'
            return
            
        # 向核心水晶移动
        if crystal and crystal.health > 0:
            dx = crystal.x - self.x
            dy = crystal.y - self.y
            dist = math.sqrt(dx * dx + dy * dy)
            
            if dist > 0:
                self.vx = dx / dist
                self.vy = dy / dist
            else:
                self.vx = 0
                self.vy = 0
        else:
            # 随机游荡
            self.wander_timer -= dt * 1000
            if self.wander_timer <= 0 or self.wander_target is None:
                self.wander_timer = random.uniform(2000, 4000)
                angle = random.uniform(0, math.pi * 2)
                self.wander_target = (self.x + math.cos(angle) * 200,
                                     self.y + math.sin(angle) * 200)
                                     
            if self.wander_target:
                dx = self.wander_target[0] - self.x
                dy = self.wander_target[1] - self.y
                dist = math.sqrt(dx * dx + dy * dy)
                
                if dist < 10:
                    self.wander_target = None
                else:
                    self.vx = dx / dist
                    self.vy = dy / dist
                    
    def _update_chase(self, dt, mage, obstacles):
        """追踪状态"""
        dist_to_mage = math.sqrt((mage.x - self.x)**2 + (mage.y - self.y)**2)
        
        # 进入攻击范围
        if dist_to_mage < self.attack_range:
            self.state = 'attack'
            return
            
        # 丢失目标
        if dist_to_mage > self.detection_range * 1.5:
            self.state = 'wander'
            return
            
        # 追踪玩家
        dx = mage.x - self.x
        dy = mage.y - self.y
        dist = math.sqrt(dx * dx + dy * dy)
        
        if dist > 0:
            self.vx = dx / dist
            self.vy = dy / dist
            
    def _update_attack(self, dt, mage):
        """攻击状态"""
        dist_to_mage = math.sqrt((mage.x - self.x)**2 + (mage.y - self.y)**2)
        
        # 目标离开攻击范围
        if dist_to_mage > self.attack_range * 1.2:
            self.state = 'chase'
            return
            
        # 停止移动
        self.vx = 0
        self.vy = 0
        
        # 执行攻击
        if self.attack_timer <= 0:
            self._perform_attack(mage)
            self.attack_timer = self.attack_cooldown
            
    def _perform_attack(self, mage):
        """执行攻击（子类可重写）"""
        # 基础近战攻击
        if self.type == 'shadow_bat':
            mage.take_damage(self.damage)
        elif self.type == 'cursed_golem':
            # 投掷岩石
            pass
            
    def _update_flee(self, dt, mage, obstacles):
        """逃跑状态"""
        # 远离玩家
        dx = self.x - mage.x
        dy = self.y - mage.y
        dist = math.sqrt(dx * dx + dy * dy)
        
        if dist > 0:
            self.vx = dx / dist
            self.vy = dy / dist
        
        # 逃跑足够远后恢复游荡
        if dist > 500:
            self.state = 'wander'
            
    def _separate_from_others(self, other_enemies):
        """与其他敌人保持分离"""
        separate_x = 0
        separate_y = 0
        count = 0
        
        for other in other_enemies:
            if other is self or not other.alive:
                continue
                
            dx = self.x - other.x
            dy = self.y - other.y
            dist = math.sqrt(dx * dx + dy * dy)
            
            if dist < self.size + other.size + 10 and dist > 0:
                separate_x += dx / dist
                separate_y += dy / dist
                count += 1
                
        if count > 0:
            separate_x /= count
            separate_y /= count
            length = math.sqrt(separate_x * separate_x + separate_y * separate_y)
            if length > 0:
                self.vx += (separate_x / length) * 0.3
                self.vy += (separate_y / length) * 0.3
                
    def take_damage(self, damage, spell_type=None):
        """受到伤害"""
        self.health -= damage
        
        # 冰系法术减速
        if spell_type == 'ice_spike':
            import random
            if random.random() < SPELLS['ice_spike']['slow_chance']:
                self.apply_slow(SPELLS['ice_spike']['slow_duration'],
                              SPELLS['ice_spike']['slow_factor'])
                
        # 检查死亡
        if self.health <= 0:
            self.alive = False
            
        # 检查狂暴（首领）
        if self.type == 'elemental_lord':
            if self.health / self.max_health < self.config['rage_threshold']:
                if not self.rage_mode:
                    self.rage_mode = True
                    self.speed *= self.config['rage_multiplier']
                    self.damage *= self.config['rage_multiplier']
                    
    def apply_slow(self, duration, factor):
        """应用减速效果"""
        self.slowed = True
        self.slow_timer = duration
        self.slow_factor = factor
        
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制敌人"""
        if not self.alive:
            return
            
        screen_x = int(self.x - camera_x)
        screen_y = int(self.y - camera_y)
        
        # 绘制不同敌人
        if self.type == 'shadow_bat':
            self._draw_shadow_bat(surface, screen_x, screen_y)
        elif self.type == 'cursed_golem':
            self._draw_cursed_golem(surface, screen_x, screen_y)
        elif self.type == 'elemental_lord':
            self._draw_elemental_lord(surface, screen_x, screen_y)
            
        # 绘制血条
        if self.health < self.max_health:
            bar_width = self.size * 2
            bar_height = 4
            health_pct = self.health / self.max_health
            
            pygame.draw.rect(surface, COLORS['dark_gray'],
                           (screen_x - bar_width // 2, screen_y - self.size - 10,
                            bar_width, bar_height))
            pygame.draw.rect(surface, COLORS['red'],
                           (screen_x - bar_width // 2, screen_y - self.size - 10,
                            int(bar_width * health_pct), bar_height))
                            
        # 绘制减速效果
        if self.slowed:
            pygame.draw.circle(surface, COLORS['ice'], (screen_x, screen_y), self.size + 5, 2)
            
    def _draw_shadow_bat(self, surface, x, y):
        """绘制暗影蝠"""
        # 身体
        pygame.draw.ellipse(surface, self.color,
                          (x - self.size, y - self.size // 2,
                           self.size * 2, self.size))
        
        # 翅膀（动画）
        wing_offset = math.sin(pygame.time.get_ticks() / 100) * 10
        wing_points_left = [
            (x - self.size, y),
            (x - self.size - 15, y - 10 + wing_offset),
            (x - self.size - 10, y + 5)
        ]
        wing_points_right = [
            (x + self.size, y),
            (x + self.size + 15, y - 10 + wing_offset),
            (x + self.size + 10, y + 5)
        ]
        pygame.draw.polygon(surface, (60, 0, 90), wing_points_left)
        pygame.draw.polygon(surface, (60, 0, 90), wing_points_right)
        
        # 眼睛
        pygame.draw.circle(surface, COLORS['red'], (x - 5, y - 2), 3)
        pygame.draw.circle(surface, COLORS['red'], (x + 5, y - 2), 3)
        
    def _draw_cursed_golem(self, surface, x, y):
        """绘制被诅咒的傀儡"""
        # 身体
        pygame.draw.rect(surface, self.color,
                        (x - self.size, y - self.size,
                         self.size * 2, self.size * 2))
        
        # 岩石纹理
        pygame.draw.rect(surface, (80, 60, 40),
                        (x - self.size + 5, y - self.size + 5,
                         self.size * 2 - 10, self.size * 2 - 10))
        
        # 眼睛（发光）
        eye_glow = abs(math.sin(pygame.time.get_ticks() / 300)) * 100 + 155
        eye_color = (eye_glow, 0, 0)
        pygame.draw.circle(surface, eye_color, (x - 10, y - 5), 6)
        pygame.draw.circle(surface, eye_color, (x + 10, y - 5), 6)
        
        # 裂缝
        pygame.draw.line(surface, (40, 30, 20),
                        (x - 15, y + 10), (x + 5, y + 15), 2)
        pygame.draw.line(surface, (40, 30, 20),
                        (x + 10, y - 15), (x + 15, y + 5), 2)
        
    def _draw_elemental_lord(self, surface, x, y):
        """绘制元素领主"""
        # 狂暴效果
        if self.rage_mode:
            pulse = abs(math.sin(pygame.time.get_ticks() / 100)) * 10
            pygame.draw.circle(surface, (255, 0, 0),
                             (x, y), int(self.size + pulse), 3)
                             
        # 主体
        pygame.draw.circle(surface, self.color, (x, y), self.size)
        
        # 核心
        core_pulse = abs(math.sin(pygame.time.get_ticks() / 200)) * 20 + 180
        core_color = (core_pulse, 0, 50)
        pygame.draw.circle(surface, core_color, (x, y), self.size - 10)
        
        # 旋转的符文环
        for i in range(8):
            angle = pygame.time.get_ticks() / 500 + i * (math.pi / 4)
            rx = x + math.cos(angle) * (self.size + 10)
            ry = y + math.sin(angle) * (self.size + 10)
            pygame.draw.circle(surface, COLORS['purple'], (int(rx), int(ry)), 5)
            
        # 能量触手
        for i in range(4):
            angle = pygame.time.get_ticks() / 300 + i * (math.pi / 2)
            tx = x + math.cos(angle) * (self.size + 20)
            ty = y + math.sin(angle) * (self.size + 20)
            pygame.draw.line(surface, COLORS['purple'],
                           (x, y), (int(tx), int(ty)), 4)


# 导入SPELLS用于减速效果
from config import SPELLS
