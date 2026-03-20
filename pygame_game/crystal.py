import math
import pygame
from typing import Tuple
from entity import Entity, ParticleSystem
from config import *

class CoreCrystal(Entity):
    def __init__(self, x: float, y: float, particle_system: ParticleSystem):
        super().__init__(x, y, 60, 80)
        self.particle_system = particle_system
        self.max_health = CRYSTAL_MAX_HEALTH
        self.health = self.max_health
        self.pulse_timer = 0.0
        self.damage_flash = 0.0
        
    def take_damage(self, damage: int) -> int:
        self.health -= damage
        self.damage_flash = 0.3
        self.particle_system.emit(self.x, self.y, COLORS['red'], 10, 3.0, 0.4, 4)
        
        if self.health <= 0:
            self.health = 0
            self.active = False
            
        return damage
        
    def heal(self, amount: int):
        self.health = min(self.max_health, self.health + amount)
        
    def is_destroyed(self) -> bool:
        return self.health <= 0
        
    def update(self, dt: float):
        self.pulse_timer += dt * 2
        if self.damage_flash > 0:
            self.damage_flash -= dt
            
    def draw(self, surface: pygame.Surface):
        pulse = math.sin(self.pulse_timer) * 0.2 + 1.0
        crystal_height = int(70 * pulse)
        crystal_width = int(40 * pulse)
        
        glow_surface = pygame.Surface((120, 140), pygame.SRCALPHA)
        glow_alpha = int(100 + 50 * math.sin(self.pulse_timer))
        glow_color = (*COLORS['cyan'], glow_alpha)
        pygame.draw.ellipse(glow_surface, glow_color, (10, 10, 100, 120))
        surface.blit(glow_surface, (int(self.x - 60), int(self.y - 70)))
        
        points = [
            (self.x, self.y - crystal_height),
            (self.x + crystal_width // 2, self.y - crystal_height // 3),
            (self.x + crystal_width // 3, self.y + crystal_height // 4),
            (self.x, self.y + crystal_height // 2),
            (self.x - crystal_width // 3, self.y + crystal_height // 4),
            (self.x - crystal_width // 2, self.y - crystal_height // 3)
        ]
        
        color = COLORS['white'] if self.damage_flash > 0 else COLORS['cyan']
        pygame.draw.polygon(surface, color, points)
        pygame.draw.polygon(surface, COLORS['white'], points, 2)
        
        inner_points = [
            (self.x, self.y - crystal_height * 0.6),
            (self.x + crystal_width * 0.25, self.y - crystal_height * 0.1),
            (self.x, self.y + crystal_height * 0.2),
            (self.x - crystal_width * 0.25, self.y - crystal_height * 0.1)
        ]
        pygame.draw.polygon(surface, COLORS['white'], inner_points)
        
        for i in range(3):
            angle = self.pulse_timer + i * 2 * math.pi / 3
            orbit_x = self.x + 50 * math.cos(angle)
            orbit_y = self.y + 30 * math.sin(angle)
            pygame.draw.circle(surface, COLORS['cyan'], (int(orbit_x), int(orbit_y)), 5)
            
        bar_width = 150
        bar_height = 12
        health_pct = self.health / self.max_health
        
        bar_x = SCREEN_WIDTH // 2 - bar_width // 2
        bar_y = 15
        
        pygame.draw.rect(surface, COLORS['dark_purple'], 
                        (bar_x - 2, bar_y - 2, bar_width + 4, bar_height + 4))
        pygame.draw.rect(surface, COLORS['dark_blue'], 
                        (bar_x, bar_y, bar_width, bar_height))
        pygame.draw.rect(surface, COLORS['cyan'], 
                        (bar_x, bar_y, int(bar_width * health_pct), bar_height))
        pygame.draw.rect(surface, COLORS['white'], 
                        (bar_x, bar_y, bar_width, bar_height), 2)
        
        font = pygame.font.Font(None, 24)
        health_text = font.render(f'核心水晶: {int(self.health)}/{self.max_health}', 
                                 True, COLORS['white'])
        surface.blit(health_text, (bar_x + bar_width // 2 - health_text.get_width() // 2, 
                                  bar_y + bar_height + 5))
