import math
import pygame
from typing import Tuple, Optional, List
from abc import ABC, abstractmethod

class Entity(ABC):
    def __init__(self, x: float, y: float, width: int, height: int):
        self.x = x
        self.y = y
        self.width = width
        self.height = height
        self.vx = 0.0
        self.vy = 0.0
        self.active = True
        self.visible = True
        
    @property
    def rect(self) -> pygame.Rect:
        return pygame.Rect(self.x - self.width // 2, self.y - self.height // 2, 
                          self.width, self.height)
    
    @property
    def center(self) -> Tuple[float, float]:
        return (self.x, self.y)
    
    def set_position(self, x: float, y: float):
        self.x = x
        self.y = y
        
    def move(self, dx: float, dy: float):
        self.x += dx
        self.y += dy
        
    def distance_to(self, other: 'Entity') -> float:
        dx = self.x - other.x
        dy = self.y - other.y
        return math.sqrt(dx * dx + dy * dy)
    
    def distance_to_point(self, x: float, y: float) -> float:
        dx = self.x - x
        dy = self.y - y
        return math.sqrt(dx * dx + dy * dy)
    
    def direction_to(self, other: 'Entity') -> Tuple[float, float]:
        dx = other.x - self.x
        dy = other.y - self.y
        dist = self.distance_to(other)
        if dist == 0:
            return (0, 0)
        return (dx / dist, dy / dist)
    
    def collides_with(self, other: 'Entity') -> bool:
        return self.rect.colliderect(other.rect)
    
    def is_on_screen(self, screen_width: int, screen_height: int) -> bool:
        return (0 - self.width < self.x < screen_width + self.width and
                0 - self.height < self.y < screen_height + self.height)
    
    @abstractmethod
    def update(self, dt: float):
        pass
    
    @abstractmethod
    def draw(self, surface: pygame.Surface):
        pass

class Particle:
    def __init__(self, x: float, y: float, vx: float, vy: float, 
                 color: Tuple[int, int, int], lifetime: float, size: int = 3):
        self.x = x
        self.y = y
        self.vx = vx
        self.vy = vy
        self.color = color
        self.lifetime = lifetime
        self.max_lifetime = lifetime
        self.size = size
        self.active = True
        
    def update(self, dt: float):
        self.x += self.vx * dt * 60
        self.y += self.vy * dt * 60
        self.lifetime -= dt
        if self.lifetime <= 0:
            self.active = False
            
    def draw(self, surface: pygame.Surface):
        alpha = int(255 * (self.lifetime / self.max_lifetime))
        size = max(1, int(self.size * (self.lifetime / self.max_lifetime)))
        color = (*self.color[:3], alpha)
        particle_surface = pygame.Surface((size * 2, size * 2), pygame.SRCALPHA)
        pygame.draw.circle(particle_surface, color, (size, size), size)
        surface.blit(particle_surface, (int(self.x - size), int(self.y - size)))

class ParticleSystem:
    def __init__(self):
        self.particles: List[Particle] = []
        
    def emit(self, x: float, y: float, color: Tuple[int, int, int], 
             count: int = 10, speed: float = 3.0, lifetime: float = 0.5, size: int = 3):
        import random
        for _ in range(count):
            angle = random.uniform(0, 2 * math.pi)
            speed_var = random.uniform(speed * 0.5, speed * 1.5)
            vx = math.cos(angle) * speed_var
            vy = math.sin(angle) * speed_var
            lifetime_var = random.uniform(lifetime * 0.7, lifetime * 1.3)
            self.particles.append(Particle(x, y, vx, vy, color, lifetime_var, size))
            
    def emit_directional(self, x: float, y: float, dx: float, dy: float,
                        color: Tuple[int, int, int], count: int = 5, 
                        speed: float = 2.0, lifetime: float = 0.3, spread: float = 0.5):
        import random
        for _ in range(count):
            angle_offset = random.uniform(-spread, spread)
            cos_a = math.cos(angle_offset)
            sin_a = math.sin(angle_offset)
            new_dx = dx * cos_a - dy * sin_a
            new_dy = dx * sin_a + dy * cos_a
            speed_var = random.uniform(speed * 0.7, speed * 1.3)
            vx = new_dx * speed_var
            vy = new_dy * speed_var
            lifetime_var = random.uniform(lifetime * 0.8, lifetime * 1.2)
            self.particles.append(Particle(x, y, vx, vy, color, lifetime_var))
            
    def update(self, dt: float):
        for particle in self.particles:
            particle.update(dt)
        self.particles = [p for p in self.particles if p.active]
        
    def draw(self, surface: pygame.Surface):
        for particle in self.particles:
            particle.draw(surface)
            
    def clear(self):
        self.particles.clear()
