import math
import random
import pygame
from typing import List, Dict, Optional, Tuple
from enemy import Enemy, Boss
from entity import ParticleSystem
from player import Player
from crystal import CoreCrystal
from config import *

class Area:
    def __init__(self, area_id: str, particle_system: ParticleSystem):
        self.area_id = area_id
        self.data = AREAS[area_id]
        self.name = self.data['name']
        self.bg_color = self.data['bg_color']
        self.enemy_types = self.data['enemy_types']
        self.boss_type = self.data['boss']
        
        self.particle_system = particle_system
        self.enemies: List[Enemy] = []
        self.boss: Optional[Boss] = None
        
        self.wave_number = 0
        self.enemies_killed = 0
        self.total_enemies_to_spawn = 30
        self.enemies_spawned = 0
        
        self.spawn_timer = 0.0
        self.wave_timer = WAVE_INTERVAL
        self.boss_spawned = False
        self.area_cleared = False
        
        self.invasion_progress = 0.0
        self.next_wave_countdown = WAVE_INTERVAL
        
        self.environment_particles: List[dict] = []
        self._init_environment()
        
    def _init_environment(self):
        for _ in range(50):
            self.environment_particles.append({
                'x': random.randint(0, SCREEN_WIDTH),
                'y': random.randint(0, SCREEN_HEIGHT),
                'speed': random.uniform(0.5, 2.0),
                'size': random.randint(1, 3),
                'alpha': random.randint(50, 150)
            })
            
    def spawn_enemy(self, player: Player, crystal: CoreCrystal):
        if self.enemies_spawned >= self.total_enemies_to_spawn:
            return
            
        enemy_type = random.choice(self.enemy_types)
        
        side = random.randint(0, 3)
        if side == 0:
            x = random.randint(0, SCREEN_WIDTH)
            y = -50
        elif side == 1:
            x = SCREEN_WIDTH + 50
            y = random.randint(0, SCREEN_HEIGHT)
        elif side == 2:
            x = random.randint(0, SCREEN_WIDTH)
            y = SCREEN_HEIGHT + 50
        else:
            x = -50
            y = random.randint(0, SCREEN_HEIGHT)
            
        enemy = Enemy(x, y, enemy_type, self.particle_system)
        
        if random.random() < 0.5:
            enemy.set_target(player)
        else:
            enemy.set_target(crystal)
            
        self.enemies.append(enemy)
        self.enemies_spawned += 1
        
    def spawn_boss(self, player: Player):
        if self.boss_spawned:
            return
            
        self.boss = Boss(SCREEN_WIDTH // 2, 100, self.boss_type, self.particle_system)
        self.boss.set_target(player)
        self.boss_spawned = True
        
    def update(self, dt: float, player: Player, crystal: CoreCrystal):
        self.spawn_timer += dt
        self.next_wave_countdown -= dt
        
        if self.spawn_timer >= ENEMY_SPAWN_INTERVAL:
            self.spawn_timer = 0.0
            if not self.boss_spawned:
                self.spawn_enemy(player, crystal)
                
        for enemy in self.enemies[:]:
            enemy.update(dt)
            
            if not enemy.active:
                player.add_essence(enemy.essence_drop)
                player.restore_mana(MANA_REGEN_ON_HIT)
                self.enemies.remove(enemy)
                self.enemies_killed += 1
                
        if self.boss:
            self.boss.update(dt)
            
            for minion in self.boss.get_minions():
                minion.update(dt)
                if not minion.active:
                    player.add_essence(minion.essence_drop)
                    
            if not self.boss.active:
                player.add_essence(self.boss.essence_drop)
                self.area_cleared = True
                
        if self.enemies_spawned >= self.total_enemies_to_spawn and len(self.enemies) == 0:
            if not self.boss_spawned:
                self.spawn_boss(player)
                
        self.invasion_progress = 1.0 - (len(self.enemies) / max(1, self.total_enemies_to_spawn))
        
        for particle in self.environment_particles:
            particle['y'] += particle['speed']
            if particle['y'] > SCREEN_HEIGHT:
                particle['y'] = 0
                particle['x'] = random.randint(0, SCREEN_WIDTH)
                
    def check_collisions(self, player: Player, crystal: CoreCrystal):
        for projectile in player.projectiles[:]:
            for enemy in self.enemies:
                if projectile.active and projectile.collides_with(enemy):
                    is_ice = player.current_spell == 'ice_shard'
                    enemy.take_damage(projectile.damage, is_ice)
                    projectile.active = False
                    break
                    
            if self.boss and projectile.active and projectile.collides_with(self.boss):
                is_ice = player.current_spell == 'ice_shard'
                self.boss.take_damage(projectile.damage, is_ice)
                projectile.active = False
                
        for enemy in self.enemies:
            if enemy.collides_with(player):
                player.take_damage(enemy.damage)
                
            if enemy.collides_with(crystal):
                crystal.take_damage(enemy.damage)
                enemy.take_damage(50)
                
            for minion in self.boss.get_minions() if self.boss else []:
                if minion.collides_with(player):
                    player.take_damage(minion.damage)
                    
        if self.boss:
            if self.boss.collides_with(player):
                player.take_damage(self.boss.damage)
            if self.boss.collides_with(crystal):
                crystal.take_damage(self.boss.damage)
                
    def draw(self, surface: pygame.Surface):
        surface.fill(self.bg_color)
        
        for particle in self.environment_particles:
            color = (*COLORS['white'], particle['alpha'])
            p_surface = pygame.Surface((particle['size'] * 2, particle['size'] * 2), 
                                       pygame.SRCALPHA)
            pygame.draw.circle(p_surface, color, 
                             (particle['size'], particle['size']), particle['size'])
            surface.blit(p_surface, (int(particle['x']), int(particle['y'])))
            
        for enemy in self.enemies:
            enemy.draw(surface)
            
        if self.boss:
            self.boss.draw(surface)
            
    def draw_ui(self, surface: pygame.Surface):
        bar_width = 20
        bar_height = 200
        x = SCREEN_WIDTH - 40
        y = SCREEN_HEIGHT // 2 - bar_height // 2
        
        pygame.draw.rect(surface, COLORS['dark_purple'], 
                        (x - 2, y - 2, bar_width + 4, bar_height + 4))
        pygame.draw.rect(surface, COLORS['dark_blue'], 
                        (x, y, bar_width, bar_height))
        pygame.draw.rect(surface, COLORS['orange'], 
                        (x, y + int(bar_height * (1 - self.invasion_progress)), 
                         bar_width, int(bar_height * self.invasion_progress)))
        pygame.draw.rect(surface, COLORS['white'], 
                        (x, y, bar_width, bar_height), 2)
        
        font = pygame.font.Font(None, 20)
        progress_text = font.render(f'{int(self.invasion_progress * 100)}%', True, COLORS['white'])
        surface.blit(progress_text, (x - 5, y - 20))
        
        wave_text = font.render(f'波次: {self.wave_number}', True, COLORS['white'])
        surface.blit(wave_text, (x - 15, y + bar_height + 10))
        
        countdown = max(0, self.next_wave_countdown)
        time_text = font.render(f'{countdown:.1f}s', True, COLORS['white'])
        surface.blit(time_text, (x - 10, y + bar_height + 30))
        
    def is_cleared(self) -> bool:
        return self.area_cleared
        
    def get_enemies(self) -> List[Enemy]:
        enemies = self.enemies[:]
        if self.boss:
            enemies.extend(self.boss.get_minions())
        return enemies
