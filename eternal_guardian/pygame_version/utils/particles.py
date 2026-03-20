"""
粒子系统 - 用于创建各种视觉效果
"""
import pygame
import random
import math
from config import COLORS, PARTICLES


class Particle:
    """单个粒子"""
    def __init__(self, x, y, vx, vy, size, color, lifetime, fade=True):
        self.x = x
        self.y = y
        self.vx = vx
        self.vy = vy
        self.size = size
        self.color = color
        self.lifetime = lifetime
        self.max_lifetime = lifetime
        self.fade = fade
        self.alive = True
        
    def update(self, dt):
        """更新粒子状态"""
        self.x += self.vx * dt * 60
        self.y += self.vy * dt * 60
        self.lifetime -= dt * 1000
        
        if self.lifetime <= 0:
            self.alive = False
            
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制粒子"""
        if not self.alive:
            return
            
        # 计算透明度
        alpha = 255
        if self.fade:
            alpha = int(255 * (self.lifetime / self.max_lifetime))
            
        # 创建带透明度的颜色
        color_with_alpha = (*self.color[:3], alpha)
        
        # 绘制粒子
        screen_x = int(self.x - camera_x)
        screen_y = int(self.y - camera_y)
        
        if 0 <= screen_x < surface.get_width() and 0 <= screen_y < surface.get_height():
            pygame.draw.circle(surface, self.color, (screen_x, screen_y), int(self.size))


class ParticleSystem:
    """粒子系统管理器"""
    def __init__(self):
        self.particles = []
        
    def spawn_particle(self, x, y, vx, vy, size, color, lifetime, fade=True):
        """生成单个粒子"""
        particle = Particle(x, y, vx, vy, size, color, lifetime, fade)
        self.particles.append(particle)
        
    def spawn_burst(self, x, y, count, speed_range, size_range, colors, lifetime_range, 
                   spread=math.pi * 2, angle_offset=0):
        """生成爆发式粒子效果"""
        for _ in range(count):
            angle = random.uniform(0, spread) + angle_offset
            speed = random.uniform(*speed_range)
            vx = math.cos(angle) * speed
            vy = math.sin(angle) * speed
            size = random.uniform(*size_range)
            color = random.choice(colors)
            lifetime = random.uniform(*lifetime_range)
            self.spawn_particle(x, y, vx, vy, size, color, lifetime)
            
    def spawn_trail(self, x, y, vx, vy, particle_type='fire_trail', density=1):
        """生成拖尾粒子效果"""
        config = PARTICLES.get(particle_type, PARTICLES['fire_trail'])
        for _ in range(density):
            offset_x = random.uniform(-5, 5)
            offset_y = random.uniform(-5, 5)
            size = random.uniform(*config['size'])
            color = random.choice(config['colors'])
            lifetime = random.uniform(*config['lifetime'])
            pvx = vx * 0.3 + random.uniform(-1, 1)
            pvy = vy * 0.3 + random.uniform(-1, 1)
            self.spawn_particle(x + offset_x, y + offset_y, pvx, pvy, size, color, lifetime)
            
    def spawn_death_effect(self, x, y, color=None):
        """生成敌人死亡效果"""
        config = PARTICLES['death_burst']
        colors = config['colors'] if color is None else [color]
        self.spawn_burst(x, y, 20, (1, 4), config['size'], colors, config['lifetime'])
        
    def spawn_essence(self, x, y, count=1):
        """生成魔法精华粒子"""
        config = PARTICLES['essence']
        for _ in range(count):
            angle = random.uniform(0, math.pi * 2)
            speed = random.uniform(0.5, 2)
            vx = math.cos(angle) * speed
            vy = math.sin(angle) * speed
            size = random.uniform(*config['size'])
            color = random.choice(config['colors'])
            lifetime = random.uniform(*config['lifetime'])
            self.spawn_particle(x, y, vx, vy, size, color, lifetime)
            
    def spawn_shield_ripple(self, x, y, radius):
        """生成护盾受击涟漪效果"""
        config = PARTICLES['shield_ripple']
        count = int(radius / 5)
        for _ in range(count):
            angle = random.uniform(0, math.pi * 2)
            px = x + math.cos(angle) * radius
            py = y + math.sin(angle) * radius
            vx = math.cos(angle) * random.uniform(0.5, 1.5)
            vy = math.sin(angle) * random.uniform(0.5, 1.5)
            size = random.uniform(*config['size'])
            color = random.choice(config['colors'])
            lifetime = random.uniform(*config['lifetime'])
            self.spawn_particle(px, py, vx, vy, size, color, lifetime)
            
    def spawn_spell_effect(self, x, y, spell_type):
        """根据法术类型生成对应效果"""
        if spell_type == 'fireball':
            config = PARTICLES['fire_trail']
            self.spawn_burst(x, y, 10, (2, 5), config['size'], config['colors'], config['lifetime'])
        elif spell_type == 'ice_spike':
            config = PARTICLES['ice_sparkle']
            self.spawn_burst(x, y, 15, (1, 3), config['size'], config['colors'], config['lifetime'])
        elif spell_type == 'arcane_missile':
            config = PARTICLES['arcane_rune']
            self.spawn_burst(x, y, 8, (2, 4), config['size'], config['colors'], config['lifetime'])
            
    def update(self, dt):
        """更新所有粒子"""
        for particle in self.particles[:]:
            particle.update(dt)
            if not particle.alive:
                self.particles.remove(particle)
                
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制所有粒子"""
        for particle in self.particles:
            particle.draw(surface, camera_x, camera_y)
            
    def clear(self):
        """清除所有粒子"""
        self.particles.clear()


class WeatherSystem:
    """天气效果系统"""
    def __init__(self, weather_type='rain'):
        self.weather_type = weather_type
        self.particles = []
        self.intensity = 1.0
        self.wind = 0
        
    def set_weather(self, weather_type):
        """设置天气类型"""
        self.weather_type = weather_type
        self.particles.clear()
        
    def update(self, dt, screen_width, screen_height, camera_x=0, camera_y=0):
        """更新天气效果"""
        # 生成新粒子
        spawn_count = int(10 * self.intensity)
        
        for _ in range(spawn_count):
            if self.weather_type == 'rain':
                x = random.randint(int(camera_x), int(camera_x + screen_width))
                y = int(camera_y - 50)
                self.particles.append({
                    'x': x, 'y': y,
                    'vx': self.wind + random.uniform(-1, 1),
                    'vy': random.uniform(10, 15),
                    'length': random.uniform(10, 20),
                    'alpha': random.uniform(100, 200)
                })
            elif self.weather_type == 'snow':
                x = random.randint(int(camera_x), int(camera_x + screen_width))
                y = int(camera_y - 50)
                self.particles.append({
                    'x': x, 'y': y,
                    'vx': self.wind + random.uniform(-2, 2),
                    'vy': random.uniform(1, 3),
                    'size': random.uniform(2, 5),
                    'alpha': random.uniform(150, 255)
                })
            elif self.weather_type == 'fog':
                x = random.randint(int(camera_x), int(camera_x + screen_width))
                y = random.randint(int(camera_y), int(camera_y + screen_height))
                self.particles.append({
                    'x': x, 'y': y,
                    'vx': self.wind * 0.5,
                    'vy': 0,
                    'size': random.uniform(20, 60),
                    'alpha': random.uniform(10, 30)
                })
                
        # 更新现有粒子
        for particle in self.particles[:]:
            particle['x'] += particle['vx']
            particle['y'] += particle['vy']
            
            # 移除超出屏幕的粒子
            if (particle['y'] > camera_y + screen_height + 100 or
                particle['x'] < camera_x - 100 or
                particle['x'] > camera_x + screen_width + 100):
                self.particles.remove(particle)
                
    def draw(self, surface, camera_x=0, camera_y=0):
        """绘制天气效果"""
        for particle in self.particles:
            screen_x = int(particle['x'] - camera_x)
            screen_y = int(particle['y'] - camera_y)
            
            if self.weather_type == 'rain':
                end_x = screen_x + int(particle['vx'] * 2)
                end_y = screen_y + int(particle['length'])
                color = (150, 150, 200, int(particle['alpha']))
                # 使用Surface绘制带透明度的线条
                temp_surf = pygame.Surface((abs(end_x - screen_x) + 2, abs(end_y - screen_y) + 2), pygame.SRCALPHA)
                pygame.draw.line(temp_surf, color[:3], 
                               (0 if end_x > screen_x else abs(end_x - screen_x), 0),
                               (abs(end_x - screen_x) if end_x > screen_x else 0, abs(end_y - screen_y)), 2)
                surface.blit(temp_surf, (min(screen_x, end_x), min(screen_y, end_y)))
            elif self.weather_type == 'snow':
                color = (255, 255, 255, int(particle['alpha']))
                pygame.draw.circle(surface, color[:3], (screen_x, screen_y), int(particle['size']))
            elif self.weather_type == 'fog':
                color = (200, 200, 200, int(particle['alpha']))
                temp_surf = pygame.Surface((int(particle['size'] * 2), int(particle['size'] * 2)), pygame.SRCALPHA)
                pygame.draw.circle(temp_surf, color, (int(particle['size']), int(particle['size'])), int(particle['size']))
                surface.blit(temp_surf, (screen_x - int(particle['size']), screen_y - int(particle['size'])))
