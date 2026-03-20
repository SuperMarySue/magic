"""
核心水晶 - 玩家需要保护的目标
"""
import pygame
import math
from config import CRYSTAL, COLORS


class Crystal:
    """核心水晶类"""
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.health = CRYSTAL['health']
        self.max_health = CRYSTAL['max_health']
        self.size = CRYSTAL['size']
        self.color = CRYSTAL['color']
        self.glow_color = CRYSTAL['glow_color']
        
        # 动画
        self.rotation = 0
        self.pulse = 0
        self.float_offset = 0
        
        # 状态
        self.alive = True
        self.invincible = False
        self.invincible_timer = 0
        
    def get_rect(self):
        """获取碰撞矩形"""
        return pygame.Rect(self.x - self.size, self.y - self.size,
                          self.size * 2, self.size * 2)
    
    def update(self, dt):
        """更新水晶状态"""
        # 更新动画
        self.rotation += 0.5 * dt * 60
        self.pulse += 0.1 * dt * 60
        self.float_offset += 1 * dt * 60
        
        # 更新无敌时间
        if self.invincible:
            self.invincible_timer -= dt * 1000
            if self.invincible_timer <= 0:
                self.invincible = False
                
        # 检查是否被摧毁
        if self.health <= 0:
            self.alive = False
            
    def take_damage(self, damage):
        """受到伤害"""
        if self.invincible:
            return False
            
        self.health -= damage
        self.invincible = True
        self.invincible_timer = 500  # 0.5秒无敌
        
        return True
    
    def heal(self, amount):
        """恢复生命值"""
        self.health = min(self.max_health, self.health + amount)
        
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制水晶"""
        screen_x = int(self.x - camera_x)
        screen_y = int(self.y - camera_y) + int(math.sin(self.float_offset / 30) * 5)
        
        # 无敌时闪烁
        if self.invincible and int(pygame.time.get_ticks() / 100) % 2 == 0:
            return
            
        # 绘制发光效果
        glow_radius = self.size + 20 + math.sin(self.pulse) * 5
        for i in range(3):
            alpha = 50 - i * 15
            glow_surface = pygame.Surface((int(glow_radius * 2), int(glow_radius * 2)), pygame.SRCALPHA)
            pygame.draw.circle(glow_surface, (*self.glow_color[:3], alpha),
                             (int(glow_radius), int(glow_radius)),
                             int(glow_radius - i * 10))
            surface.blit(glow_surface, (screen_x - int(glow_radius), screen_y - int(glow_radius)))
            
        # 绘制水晶主体
        points = []
        for i in range(6):
            angle = math.radians(self.rotation + i * 60)
            px = screen_x + math.cos(angle) * self.size
            py = screen_y + math.sin(angle) * self.size
            points.append((px, py))
        pygame.draw.polygon(surface, self.color, points)
        pygame.draw.polygon(surface, COLORS['white'], points, 3)
        
        # 绘制内部核心
        core_points = []
        for i in range(6):
            angle = math.radians(-self.rotation + i * 60)
            px = screen_x + math.cos(angle) * (self.size * 0.6)
            py = screen_y + math.sin(angle) * (self.size * 0.6)
            core_points.append((px, py))
        pygame.draw.polygon(surface, self.glow_color, core_points)
        
        # 绘制符文环
        for i in range(12):
            angle = math.radians(self.rotation * 2 + i * 30)
            rx = screen_x + math.cos(angle) * (self.size + 15)
            ry = screen_y + math.sin(angle) * (self.size + 15)
            pygame.draw.circle(surface, COLORS['white'], (int(rx), int(ry)), 3)
            
    def draw_health_bar(self, surface, x, y, width, height):
        """绘制生命值条（用于UI）"""
        health_pct = max(0, self.health / self.max_health)
        
        # 背景
        pygame.draw.rect(surface, COLORS['dark_gray'], (x, y, width, height))
        
        # 生命值
        if health_pct > 0.6:
            color = COLORS['green']
        elif health_pct > 0.3:
            color = COLORS['yellow']
        else:
            color = COLORS['red']
            
        pygame.draw.rect(surface, color, (x, y, int(width * health_pct), height))
        
        # 边框
        pygame.draw.rect(surface, COLORS['white'], (x, y, width, height), 2)
        
        # 文字
        font = pygame.font.SysFont(None, 24)
        text = font.render(f"{int(self.health)}/{self.max_health}", True, COLORS['white'])
        text_rect = text.get_rect(center=(x + width // 2, y + height // 2))
        surface.blit(text, text_rect)
