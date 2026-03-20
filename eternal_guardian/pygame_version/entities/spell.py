"""
法术系统 - 各种魔法投射物
"""
import pygame
import math
from config import SPELLS, COLORS


class SpellProjectile:
    """法术投射物"""
    def __init__(self, x, y, target_x, target_y, spell_type):
        self.x = x
        self.y = y
        self.spell_type = spell_type
        self.config = SPELLS[spell_type]
        
        # 计算方向
        dx = target_x - x
        dy = target_y - y
        distance = math.sqrt(dx * dx + dy * dy)
        
        if distance > 0:
            self.vx = (dx / distance) * self.config['speed']
            self.vy = (dy / distance) * self.config['speed']
        else:
            self.vx = 0
            self.vy = 0
            
        self.size = self.config['size']
        self.color = self.config['color']
        self.damage = self.config['damage']
        self.lifetime = self.config['lifetime'] / 1000  # 转换为秒
        self.alive = True
        
        # 追踪相关
        self.homing = self.config.get('homing', False)
        self.target = None
        self.homing_strength = 0.1
        
        # 动画
        self.rotation = 0
        self.rotation_speed = 5
        
    def update(self, dt, enemies, particle_system):
        """更新投射物"""
        # 追踪目标
        if self.homing and enemies:
            self._update_homing(enemies)
            
        # 移动
        self.x += self.vx * dt * 60
        self.y += self.vy * dt * 60
        
        # 更新旋转
        self.rotation += self.rotation_speed
        
        # 生成拖尾效果
        if self.config.get('trail', False) and particle_system:
            particle_system.spawn_trail(self.x, self.y, self.vx, self.vy, 
                                      f'{self.spell_type}_trail', density=1)
        elif self.spell_type == 'ice_spike' and particle_system:
            particle_system.spawn_trail(self.x, self.y, self.vx, self.vy, 
                                      'ice_sparkle', density=1)
        elif self.spell_type == 'arcane_missile' and particle_system:
            particle_system.spawn_trail(self.x, self.y, self.vx, self.vy, 
                                      'arcane_rune', density=1)
            
        # 更新生命周期
        self.lifetime -= dt
        if self.lifetime <= 0:
            self.alive = False
            
    def _update_homing(self, enemies):
        """更新追踪逻辑"""
        # 寻找最近的目标
        if self.target is None or not self.target.alive:
            closest = None
            closest_dist = float('inf')
            for enemy in enemies:
                if enemy.alive:
                    dx = enemy.x - self.x
                    dy = enemy.y - self.y
                    dist = math.sqrt(dx * dx + dy * dy)
                    if dist < closest_dist:
                        closest_dist = dist
                        closest = enemy
            self.target = closest
            
        # 追踪目标
        if self.target and self.target.alive:
            dx = self.target.x - self.x
            dy = self.target.y - self.y
            dist = math.sqrt(dx * dx + dy * dy)
            
            if dist > 0:
                target_vx = (dx / dist) * self.config['speed']
                target_vy = (dy / dist) * self.config['speed']
                
                # 平滑转向
                self.vx += (target_vx - self.vx) * self.homing_strength
                self.vy += (target_vy - self.vy) * self.homing_strength
                
                # 保持速度
                current_speed = math.sqrt(self.vx * self.vx + self.vy * self.vy)
                if current_speed > 0:
                    self.vx = (self.vx / current_speed) * self.config['speed']
                    self.vy = (self.vy / current_speed) * self.config['speed']
                    
    def get_rect(self):
        """获取碰撞矩形"""
        return pygame.Rect(self.x - self.size, self.y - self.size,
                          self.size * 2, self.size * 2)
    
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制投射物"""
        screen_x = int(self.x - camera_x)
        screen_y = int(self.y - camera_y)
        
        if self.spell_type == 'fireball':
            # 火球 - 带发光效果
            glow_surface = pygame.Surface((self.size * 4, self.size * 4), pygame.SRCALPHA)
            for i in range(3):
                radius = self.size * (3 - i)
                alpha = 100 - i * 30
                color = (255, 100 + i * 30, 0, alpha)
                pygame.draw.circle(glow_surface, color, 
                                 (self.size * 2, self.size * 2), radius)
            surface.blit(glow_surface, (screen_x - self.size * 2, screen_y - self.size * 2))
            
            # 核心
            pygame.draw.circle(surface, self.color, (screen_x, screen_y), self.size)
            pygame.draw.circle(surface, COLORS['yellow'], (screen_x, screen_y), self.size // 2)
            
        elif self.spell_type == 'ice_spike':
            # 冰锥 - 菱形
            points = []
            angle = math.atan2(self.vy, self.vx)
            for i in range(4):
                a = angle + i * math.pi / 2
                r = self.size if i % 2 == 0 else self.size // 2
                px = screen_x + math.cos(a) * r
                py = screen_y + math.sin(a) * r
                points.append((px, py))
            pygame.draw.polygon(surface, self.color, points)
            pygame.draw.polygon(surface, COLORS['white'], points, 2)
            
        elif self.spell_type == 'arcane_missile':
            # 奥术飞弹 - 旋转符文
            points = []
            for i in range(6):
                angle = math.radians(self.rotation + i * 60)
                px = screen_x + math.cos(angle) * self.size
                py = screen_y + math.sin(angle) * self.size
                points.append((px, py))
            pygame.draw.polygon(surface, self.color, points)
            pygame.draw.polygon(surface, COLORS['white'], points, 2)
            # 中心
            pygame.draw.circle(surface, COLORS['white'], (screen_x, screen_y), self.size // 3)


class ShieldEffect:
    """护盾效果"""
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.config = SPELLS['shield']
        self.size = self.config['size']
        self.color = self.config['color']
        self.pulse = 0
        self.pulse_speed = 0.1
        
    def update(self, x, y):
        """更新护盾位置"""
        self.x = x
        self.y = y
        self.pulse += self.pulse_speed
        
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制护盾"""
        screen_x = int(self.x - camera_x)
        screen_y = int(self.y - camera_y)
        
        # 脉动效果
        pulse_size = self.size + math.sin(self.pulse) * 3
        
        # 外圈
        shield_surface = pygame.Surface((int(pulse_size * 2), int(pulse_size * 2)), pygame.SRCALPHA)
        pygame.draw.circle(shield_surface, (*self.color[:3], 80), 
                         (int(pulse_size), int(pulse_size)), int(pulse_size))
        pygame.draw.circle(shield_surface, (*self.color[:3], 180), 
                         (int(pulse_size), int(pulse_size)), int(pulse_size), 3)
        surface.blit(shield_surface, (screen_x - int(pulse_size), screen_y - int(pulse_size)))
        
        # 符文环
        rune_count = 6
        for i in range(rune_count):
            angle = self.pulse + i * (2 * math.pi / rune_count)
            rx = screen_x + math.cos(angle) * (pulse_size - 10)
            ry = screen_y + math.sin(angle) * (pulse_size - 10)
            pygame.draw.circle(surface, COLORS['white'], (int(rx), int(ry)), 3)


class MagicEssence:
    """魔法精华 - 可收集的资源"""
    def __init__(self, x, y, amount=1):
        self.x = x
        self.y = y
        self.amount = amount
        self.size = 8
        self.color = COLORS['crystal']
        self.float_offset = random.uniform(0, math.pi * 2)
        self.float_speed = 2
        self.lifetime = 10  # 10秒后消失
        self.alive = True
        
    def update(self, dt, mage):
        """更新精华状态"""
        # 漂浮动画
        self.float_offset += self.float_speed * dt
        
        # 向玩家移动（磁力效果）
        dx = mage.x - self.x
        dy = mage.y - self.y
        dist = math.sqrt(dx * dx + dy * dy)
        
        if dist < 100:  # 磁力范围
            speed = 5 * (1 - dist / 100)
            if dist > 0:
                self.x += (dx / dist) * speed * dt * 60
                self.y += (dy / dist) * speed * dt * 60
                
        # 更新生命周期
        self.lifetime -= dt
        if self.lifetime <= 0:
            self.alive = False
            
    def get_rect(self):
        """获取碰撞矩形"""
        return pygame.Rect(self.x - self.size, self.y - self.size,
                          self.size * 2, self.size * 2)
    
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制魔法精华"""
        screen_x = int(self.x - camera_x)
        screen_y = int(self.y - camera_y) + int(math.sin(self.float_offset) * 3)
        
        # 发光效果
        glow_surface = pygame.Surface((self.size * 4, self.size * 4), pygame.SRCALPHA)
        pygame.draw.circle(glow_surface, (0, 255, 200, 100), 
                         (self.size * 2, self.size * 2), self.size * 2)
        surface.blit(glow_surface, (screen_x - self.size * 2, screen_y - self.size * 2))
        
        # 核心
        pygame.draw.circle(surface, self.color, (screen_x, screen_y), self.size)
        pygame.draw.circle(surface, COLORS['white'], (screen_x, screen_y), self.size // 2)


# 导入random用于魔法精华
import random
