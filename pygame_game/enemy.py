import math
import random
import pygame
from typing import Tuple, List, Optional
from entity import Entity, ParticleSystem
from state_machine import StateMachine, EnemyState
from config import *

class Enemy(Entity):
    def __init__(self, x: float, y: float, enemy_type: str, particle_system: ParticleSystem):
        stats = ENEMY_STATS.get(enemy_type, ENEMY_STATS['shadow_bat'])
        size = stats['size']
        super().__init__(x, y, size, size)
        
        self.enemy_type = enemy_type
        self.particle_system = particle_system
        self.state_machine = StateMachine(EnemyState.WANDER)
        
        self.max_health = stats['health']
        self.health = self.max_health
        self.speed = stats['speed']
        self.damage = stats['damage']
        self.essence_drop = stats['essence_drop']
        self.size = size
        
        self.target = None
        self.target_x = 0.0
        self.target_y = 0.0
        
        self.attack_cooldown = 0.0
        self.attack_range = size * 3
        self.chase_range = 300
        self.wander_timer = 0.0
        self.wander_direction = random.uniform(0, 2 * math.pi)
        
        self.hit_flash = 0.0
        self.slow_timer = 0.0
        self.slow_amount = 1.0
        
        self.color = self._get_color()
        
        self._setup_state_transitions()
        
    def _get_color(self) -> Tuple[int, int, int]:
        colors = {
            'shadow_bat': COLORS['purple'],
            'cursed_puppet': COLORS['dark_green'],
            'ice_elemental': COLORS['cyan'],
            'poison_sprite': COLORS['green']
        }
        return colors.get(self.enemy_type, COLORS['red'])
        
    def _setup_state_transitions(self):
        self.state_machine.add_transition(EnemyState.WANDER, EnemyState.CHASE)
        self.state_machine.add_transition(EnemyState.WANDER, EnemyState.ATTACK)
        self.state_machine.add_transition(EnemyState.WANDER, EnemyState.FLEE)
        self.state_machine.add_transition(EnemyState.WANDER, EnemyState.DEAD)
        
        self.state_machine.add_transition(EnemyState.CHASE, EnemyState.WANDER)
        self.state_machine.add_transition(EnemyState.CHASE, EnemyState.ATTACK)
        self.state_machine.add_transition(EnemyState.CHASE, EnemyState.FLEE)
        self.state_machine.add_transition(EnemyState.CHASE, EnemyState.DEAD)
        
        self.state_machine.add_transition(EnemyState.ATTACK, EnemyState.CHASE)
        self.state_machine.add_transition(EnemyState.ATTACK, EnemyState.WANDER)
        self.state_machine.add_transition(EnemyState.ATTACK, EnemyState.DEAD)
        
        self.state_machine.add_transition(EnemyState.FLEE, EnemyState.WANDER)
        self.state_machine.add_transition(EnemyState.FLEE, EnemyState.DEAD)
        
    def set_target(self, target):
        self.target = target
        
    def take_damage(self, damage: int, is_ice: bool = False) -> int:
        self.health -= damage
        self.hit_flash = 0.2
        
        if is_ice and random.random() < 0.3:
            self.slow_timer = 2.0
            self.slow_amount = 0.5
            
        self.particle_system.emit(self.x, self.y, COLORS['red'], 5, 2.0, 0.3, 3)
        
        if self.health <= 0:
            self.health = 0
            self.state_machine.change_state(EnemyState.DEAD)
            self._on_death()
            
        return damage
        
    def _on_death(self):
        self.particle_system.emit(self.x, self.y, COLORS['yellow'], 20, 5.0, 0.8, 4)
        self.active = False
        
    def update(self, dt: float):
        if not self.active:
            return
            
        self.state_machine.update(dt)
        
        if self.hit_flash > 0:
            self.hit_flash -= dt
            
        if self.slow_timer > 0:
            self.slow_timer -= dt
            if self.slow_timer <= 0:
                self.slow_amount = 1.0
                
        if self.attack_cooldown > 0:
            self.attack_cooldown -= dt
            
        current_speed = self.speed * self.slow_amount
        
        if self.state_machine.is_state(EnemyState.DEAD):
            return
            
        if self.target:
            dist_to_target = self.distance_to(self.target)
            
            if self.health < self.max_health * 0.2 and random.random() < 0.01:
                self.state_machine.change_state(EnemyState.FLEE)
                
            if self.state_machine.is_state(EnemyState.WANDER):
                self.wander_timer -= dt
                if self.wander_timer <= 0:
                    self.wander_direction = random.uniform(0, 2 * math.pi)
                    self.wander_timer = random.uniform(1.0, 3.0)
                    
                self.vx = math.cos(self.wander_direction) * current_speed * 0.5
                self.vy = math.sin(self.wander_direction) * current_speed * 0.5
                self.x += self.vx
                self.y += self.vy
                
                if dist_to_target < self.chase_range:
                    self.state_machine.change_state(EnemyState.CHASE)
                    
            elif self.state_machine.is_state(EnemyState.CHASE):
                if dist_to_target > self.chase_range * 1.5:
                    self.state_machine.change_state(EnemyState.WANDER)
                elif dist_to_target < self.attack_range:
                    self.state_machine.change_state(EnemyState.ATTACK)
                else:
                    dx = self.target.x - self.x
                    dy = self.target.y - self.y
                    dist = max(1, math.sqrt(dx * dx + dy * dy))
                    self.x += (dx / dist) * current_speed
                    self.y += (dy / dist) * current_speed
                    
            elif self.state_machine.is_state(EnemyState.ATTACK):
                if dist_to_target > self.attack_range * 1.2:
                    self.state_machine.change_state(EnemyState.CHASE)
                elif self.attack_cooldown <= 0:
                    self._perform_attack()
                    self.attack_cooldown = 1.0
                    
            elif self.state_machine.is_state(EnemyState.FLEE):
                if self.target:
                    dx = self.x - self.target.x
                    dy = self.y - self.target.y
                    dist = max(1, math.sqrt(dx * dx + dy * dy))
                    self.x += (dx / dist) * current_speed
                    self.y += (dy / dist) * current_speed
                    
                if dist_to_target > self.chase_range * 2:
                    self.state_machine.change_state(EnemyState.WANDER)
                    
        self.x = max(self.size, min(SCREEN_WIDTH - self.size, self.x))
        self.y = max(self.size, min(SCREEN_HEIGHT - self.size, self.y))
        
    def _perform_attack(self):
        pass
        
    def draw(self, surface: pygame.Surface):
        if not self.active:
            return
            
        color = COLORS['white'] if self.hit_flash > 0 else self.color
        
        if self.enemy_type == 'shadow_bat':
            wing_offset = math.sin(pygame.time.get_ticks() * 0.02) * 5
            pygame.draw.ellipse(surface, color, 
                              (self.x - 15, self.y - 10 + wing_offset, 15, 20))
            pygame.draw.ellipse(surface, color, 
                              (self.x, self.y - 10 - wing_offset, 15, 20))
            pygame.draw.circle(surface, COLORS['dark_purple'], (int(self.x), int(self.y)), 10)
            pygame.draw.circle(surface, COLORS['red'], (int(self.x - 3), int(self.y - 3)), 3)
            pygame.draw.circle(surface, COLORS['red'], (int(self.x + 3), int(self.y - 3)), 3)
            
        elif self.enemy_type == 'cursed_puppet':
            pygame.draw.rect(surface, color, 
                           (self.x - 15, self.y - 20, 30, 40))
            pygame.draw.circle(surface, COLORS['dark_green'], (int(self.x), int(self.y - 25)), 12)
            pygame.draw.circle(surface, COLORS['red'], (int(self.x - 4), int(self.y - 27)), 4)
            pygame.draw.circle(surface, COLORS['red'], (int(self.x + 4), int(self.y - 27)), 4)
            pygame.draw.line(surface, COLORS['dark_green'], 
                           (self.x - 8, self.y - 15), (self.x - 8, self.y + 15), 3)
            pygame.draw.line(surface, COLORS['dark_green'], 
                           (self.x + 8, self.y - 15), (self.x + 8, self.y + 15), 3)
            
        elif self.enemy_type == 'ice_elemental':
            points = []
            for i in range(6):
                angle = i * math.pi / 3 + pygame.time.get_ticks() * 0.001
                r = 18 if i % 2 == 0 else 12
                points.append((self.x + r * math.cos(angle), self.y + r * math.sin(angle)))
            pygame.draw.polygon(surface, color, points)
            pygame.draw.circle(surface, COLORS['white'], (int(self.x), int(self.y)), 8)
            
        elif self.enemy_type == 'poison_sprite':
            for i in range(3):
                offset = i * 120 + pygame.time.get_ticks() * 0.1
                bx = self.x + 10 * math.cos(math.radians(offset))
                by = self.y + 10 * math.sin(math.radians(offset))
                pygame.draw.circle(surface, color, (int(bx), int(by)), 8)
            pygame.draw.circle(surface, COLORS['yellow'], (int(self.x), int(self.y)), 6)
            
        else:
            pygame.draw.circle(surface, color, (int(self.x), int(self.y)), self.size // 2)
            
        if self.slow_timer > 0:
            pygame.draw.circle(surface, COLORS['cyan'], (int(self.x), int(self.y)), 
                             self.size // 2 + 5, 2)
            
        bar_width = 30
        bar_height = 4
        health_pct = self.health / self.max_health
        pygame.draw.rect(surface, COLORS['red'], 
                        (self.x - bar_width // 2, self.y - self.size - 10, 
                         bar_width, bar_height))
        pygame.draw.rect(surface, COLORS['green'], 
                        (self.x - bar_width // 2, self.y - self.size - 10, 
                         int(bar_width * health_pct), bar_height))

class Boss(Enemy):
    def __init__(self, x: float, y: float, boss_type: str, particle_system: ParticleSystem):
        stats = BOSS_STATS.get(boss_type, BOSS_STATS['corrupted_nature_lord'])
        size = stats['size']
        super().__init__(x, y, 'cursed_puppet', particle_system)
        
        self.boss_type = boss_type
        self.max_health = stats['health']
        self.health = self.max_health
        self.speed = stats['speed']
        self.damage = stats['damage']
        self.essence_drop = stats['essence_drop']
        self.size = size
        self.width = size
        self.height = size
        
        self.phase = 1
        self.special_attack_cooldown = 5.0
        self.summon_cooldown = 8.0
        self.minions: List[Enemy] = []
        
        self.rage_mode = False
        self.rage_threshold = 0.3
        
        self.attack_patterns = ['summon', 'projectile_spray', 'charge', 'area_attack']
        self.current_pattern = 0
        
    def update(self, dt: float):
        if not self.active:
            return
            
        if not self.rage_mode and self.health < self.max_health * self.rage_threshold:
            self.rage_mode = True
            self.speed *= 1.5
            self.damage *= 1.3
            self.particle_system.emit(self.x, self.y, COLORS['red'], 50, 8.0, 1.0, 8)
            
        if self.health < self.max_health * 0.6 and self.phase == 1:
            self.phase = 2
        elif self.health < self.max_health * 0.3 and self.phase == 2:
            self.phase = 3
            
        super().update(dt)
        
        if self.special_attack_cooldown > 0:
            self.special_attack_cooldown -= dt
            
        if self.summon_cooldown > 0:
            self.summon_cooldown -= dt
            
        for minion in self.minions[:]:
            minion.update(dt)
            if not minion.active:
                self.minions.remove(minion)
                
    def _perform_attack(self):
        if self.special_attack_cooldown <= 0:
            self._special_attack()
            self.special_attack_cooldown = 3.0 / self.phase
        else:
            super()._perform_attack()
            
    def _special_attack(self):
        pattern = self.attack_patterns[self.current_pattern]
        self.current_pattern = (self.current_pattern + 1) % len(self.attack_patterns)
        
        if pattern == 'summon' and self.summon_cooldown <= 0:
            self._summon_minions()
            self.summon_cooldown = 8.0
        elif pattern == 'projectile_spray':
            self._projectile_spray()
        elif pattern == 'charge':
            self._charge_attack()
        elif pattern == 'area_attack':
            self._area_attack()
            
    def _summon_minions(self):
        for i in range(3):
            angle = i * 2 * math.pi / 3
            x = self.x + 100 * math.cos(angle)
            y = self.y + 100 * math.sin(angle)
            minion = Enemy(x, y, 'shadow_bat', self.particle_system)
            minion.set_target(self.target)
            self.minions.append(minion)
        self.particle_system.emit(self.x, self.y, COLORS['purple'], 30, 5.0, 0.6, 6)
        
    def _projectile_spray(self):
        self.particle_system.emit(self.x, self.y, self.color, 20, 8.0, 0.5, 5)
        
    def _charge_attack(self):
        if self.target:
            dx = self.target.x - self.x
            dy = self.target.y - self.y
            dist = max(1, math.sqrt(dx * dx + dy * dy))
            self.x += (dx / dist) * 100
            self.y += (dy / dist) * 100
            self.particle_system.emit(self.x, self.y, COLORS['orange'], 30, 6.0, 0.5, 6)
            
    def _area_attack(self):
        self.particle_system.emit(self.x, self.y, COLORS['red'], 50, 10.0, 0.8, 10)
        
    def draw(self, surface: pygame.Surface):
        if not self.active:
            return
            
        color = COLORS['white'] if self.hit_flash > 0 else self.color
        
        if self.rage_mode:
            glow_surface = pygame.Surface((self.size * 3, self.size * 3), pygame.SRCALPHA)
            pulse = int(50 + 30 * math.sin(pygame.time.get_ticks() * 0.01))
            pygame.draw.circle(glow_surface, (*COLORS['red'], pulse), 
                             (self.size * 3 // 2, self.size * 3 // 2), self.size)
            surface.blit(glow_surface, (int(self.x - self.size * 1.5), 
                                        int(self.y - self.size * 1.5)))
        
        if self.boss_type == 'corrupted_nature_lord':
            pygame.draw.circle(surface, COLORS['dark_green'], (int(self.x), int(self.y)), 
                             self.size // 2)
            for i in range(8):
                angle = i * math.pi / 4 + pygame.time.get_ticks() * 0.002
                bx = self.x + (self.size // 2 - 10) * math.cos(angle)
                by = self.y + (self.size // 2 - 10) * math.sin(angle)
                pygame.draw.circle(surface, COLORS['green'], (int(bx), int(by)), 15)
            pygame.draw.circle(surface, COLORS['yellow'], (int(self.x), int(self.y)), 25)
            
        elif self.boss_type == 'frozen_titan':
            points = []
            for i in range(8):
                angle = i * math.pi / 4
                r = self.size // 2 if i % 2 == 0 else self.size // 3
                points.append((self.x + r * math.cos(angle), self.y + r * math.sin(angle)))
            pygame.draw.polygon(surface, COLORS['cyan'], points)
            pygame.draw.circle(surface, COLORS['white'], (int(self.x), int(self.y)), 30)
            
        elif self.boss_type == 'void_hydra':
            for i in range(5):
                angle = i * 2 * math.pi / 5 + pygame.time.get_ticks() * 0.001
                hx = self.x + 60 * math.cos(angle)
                hy = self.y + 60 * math.sin(angle)
                pygame.draw.circle(surface, COLORS['purple'], (int(hx), int(hy)), 25)
                pygame.draw.circle(surface, COLORS['red'], (int(hx), int(hy)), 10)
            pygame.draw.circle(surface, COLORS['dark_purple'], (int(self.x), int(self.y)), 50)
            
        else:
            pygame.draw.circle(surface, color, (int(self.x), int(self.y)), self.size // 2)
            
        bar_width = 200
        bar_height = 15
        health_pct = self.health / self.max_health
        
        bar_x = SCREEN_WIDTH // 2 - bar_width // 2
        bar_y = 60
        
        pygame.draw.rect(surface, COLORS['dark_purple'], 
                        (bar_x - 2, bar_y - 2, bar_width + 4, bar_height + 4))
        pygame.draw.rect(surface, COLORS['red'], 
                        (bar_x, bar_y, bar_width, bar_height))
        pygame.draw.rect(surface, COLORS['green'] if not self.rage_mode else COLORS['orange'], 
                        (bar_x, bar_y, int(bar_width * health_pct), bar_height))
        pygame.draw.rect(surface, COLORS['white'], 
                        (bar_x, bar_y, bar_width, bar_height), 2)
        
        font = pygame.font.Font(None, 28)
        boss_names = {
            'corrupted_nature_lord': '被腐蚀的自然领主',
            'frozen_titan': '冰霜泰坦',
            'void_hydra': '虚空九头蛇'
        }
        name_text = font.render(boss_names.get(self.boss_type, 'Boss'), True, COLORS['white'])
        surface.blit(name_text, (bar_x + bar_width // 2 - name_text.get_width() // 2, bar_y - 25))
        
        for minion in self.minions:
            minion.draw(surface)
            
    def get_minions(self) -> List[Enemy]:
        return self.minions
