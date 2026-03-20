import pygame
import sys
import math
import random
from enum import Enum

class GameState(Enum):
    MENU = 1
    PLAYING = 2
    PAUSED = 3
    GAME_OVER = 4
    VICTORY = 5

class PlayerState(Enum):
    NORMAL = 1
    DASHING = 2
    CASTING = 3
    SHIELDING = 4
    HIT = 5

class MagicGuardian:
    def __init__(self):
        pygame.init()
        self.width = 1280
        self.height = 720
        self.screen = pygame.display.set_mode((self.width, self.height))
        pygame.display.set_caption("永恒守护者 - Magic Guardian")
        self.clock = pygame.time.Clock()
        self.font = pygame.font.Font(None, 36)
        self.large_font = pygame.font.Font(None, 72)
        
        self.state = GameState.MENU
        self.delta_time = 0
        
        self.init_game()
        
    def init_game(self):
        self.player = {
            'x': self.width // 2,
            'y': self.height // 2 + 150,
            'radius': 20,
            'speed': 300,
            'health': 100,
            'max_health': 100,
            'mana': 100,
            'max_mana': 100,
            'essence': 0,
            'state': PlayerState.NORMAL,
            'invincible': False,
            'invincible_timer': 0,
            'dash_cooldown': 0,
            'velocity_x': 0,
            'velocity_y': 0
        }
        
        self.crystal = {
            'x': self.width // 2,
            'y': self.height // 2,
            'radius': 40,
            'health': 100,
            'max_health': 100
        }
        
        self.enemies = []
        self.projectiles = []
        self.essences = []
        self.particles = []
        
        self.current_wave = 1
        self.enemies_killed = 0
        self.wave_timer = 0
        self.spawn_timer = 0
        
        self.keys = {}
        self.mouse_pos = (0, 0)
        self.mouse_pressed = {'left': False, 'right': False}
        
    def run(self):
        while True:
            self.handle_events()
            
            if self.state == GameState.PLAYING:
                self.update()
                self.render()
            elif self.state == GameState.MENU:
                self.render_menu()
            elif self.state == GameState.GAME_OVER:
                self.render_game_over()
                
            pygame.display.flip()
            self.delta_time = self.clock.tick(60) / 1000.0
            
    def handle_events(self):
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit()
                
            if event.type == pygame.KEYDOWN:
                self.keys[event.key] = True
                
                if event.key == pygame.K_ESCAPE:
                    if self.state == GameState.PLAYING:
                        self.state = GameState.PAUSED
                    elif self.state == GameState.PAUSED:
                        self.state = GameState.PLAYING
                        
            if event.type == pygame.KEYUP:
                self.keys[event.key] = False
                
            if event.type == pygame.MOUSEMOTION:
                self.mouse_pos = event.pos
                
            if event.type == pygame.MOUSEBUTTONDOWN:
                if event.button == 1:
                    self.mouse_pressed['left'] = True
                    if self.state == GameState.MENU:
                        self.state = GameState.PLAYING
                    elif self.state == GameState.GAME_OVER:
                        self.init_game()
                        self.state = GameState.PLAYING
                    elif self.state == GameState.PLAYING:
                        self.shoot_fireball()
                elif event.button == 3:
                    self.mouse_pressed['right'] = True
                    
            if event.type == pygame.MOUSEBUTTONUP:
                if event.button == 1:
                    self.mouse_pressed['left'] = False
                elif event.button == 3:
                    self.mouse_pressed['right'] = False
                    
    def update(self):
        self.update_player()
        self.update_enemies()
        self.update_projectiles()
        self.update_essences()
        self.update_particles()
        self.check_collisions()
        self.manage_waves()
        
        if self.player['invincible']:
            self.player['invincible_timer'] -= self.delta_time
            if self.player['invincible_timer'] <= 0:
                self.player['invincible'] = False
                
        if self.player['dash_cooldown'] > 0:
            self.player['dash_cooldown'] -= self.delta_time
            
        if self.player['mana'] < self.player['max_mana']:
            self.player['mana'] += 10 * self.delta_time
            if self.player['mana'] > self.player['max_mana']:
                self.player['mana'] = self.player['max_mana']
                
    def update_player(self):
        move_x = 0
        move_y = 0
        
        if self.keys.get(pygame.K_w, False) or self.keys.get(pygame.K_UP, False):
            move_y -= 1
        if self.keys.get(pygame.K_s, False) or self.keys.get(pygame.K_DOWN, False):
            move_y += 1
        if self.keys.get(pygame.K_a, False) or self.keys.get(pygame.K_LEFT, False):
            move_x -= 1
        if self.keys.get(pygame.K_d, False) or self.keys.get(pygame.K_RIGHT, False):
            move_x += 1
            
        if move_x != 0 and move_y != 0:
            length = math.sqrt(move_x * move_x + move_y * move_y)
            move_x /= length
            move_y /= length
            
        if self.keys.get(pygame.K_LSHIFT, False) and self.player['dash_cooldown'] <= 0 and self.player['mana'] >= 20:
            self.perform_dash(move_x, move_y)
            
        if self.mouse_pressed['right'] and self.player['mana'] >= 5:
            self.player['state'] = PlayerState.SHIELDING
            self.player['mana'] -= 20 * self.delta_time
        else:
            if self.player['state'] == PlayerState.SHIELDING:
                self.player['state'] = PlayerState.NORMAL
                
        if self.player['state'] != PlayerState.DASHING:
            self.player['x'] += move_x * self.player['speed'] * self.delta_time
            self.player['y'] += move_y * self.player['speed'] * self.delta_time
            
        self.player['x'] = max(self.player['radius'], min(self.width - self.player['radius'], self.player['x']))
        self.player['y'] = max(self.player['radius'], min(self.height - self.player['radius'], self.player['y']))
        
    def perform_dash(self, dir_x, dir_y):
        if dir_x == 0 and dir_y == 0:
            dir_x = 1
            
        dash_distance = 150
        self.player['x'] += dir_x * dash_distance
        self.player['y'] += dir_y * dash_distance
        
        self.player['mana'] -= 20
        self.player['dash_cooldown'] = 1.0
        self.player['invincible'] = True
        self.player['invincible_timer'] = 0.15
        self.player['state'] = PlayerState.DASHING
        
        for _ in range(15):
            self.particles.append({
                'x': self.player['x'],
                'y': self.player['y'],
                'vx': random.uniform(-50, 50),
                'vy': random.uniform(-50, 50),
                'life': 0.3,
                'max_life': 0.3,
                'radius': random.uniform(3, 8),
                'color': (102, 126, 234)
            })
            
        pygame.time.set_timer(pygame.USEREVENT + 1, 150, True)
        
    def shoot_fireball(self):
        if self.player['mana'] < 10:
            return
            
        dx = self.mouse_pos[0] - self.player['x']
        dy = self.mouse_pos[1] - self.player['y']
        angle = math.atan2(dy, dx)
        
        self.projectiles.append({
            'x': self.player['x'],
            'y': self.player['y'],
            'radius': 10,
            'speed': 600,
            'angle': angle,
            'damage': 25,
            'color': (255, 102, 0),
            'type': 'fireball'
        })
        
        self.player['mana'] -= 10
        
    def update_enemies(self):
        for enemy in self.enemies:
            dist_to_player = math.hypot(enemy['x'] - self.player['x'], enemy['y'] - self.player['y'])
            dist_to_crystal = math.hypot(enemy['x'] - self.crystal['x'], enemy['y'] - self.crystal['y'])
            
            if dist_to_player < 200:
                target_x, target_y = self.player['x'], self.player['y']
            else:
                target_x, target_y = self.crystal['x'], self.crystal['y']
                
            angle = math.atan2(target_y - enemy['y'], target_x - enemy['x'])
            enemy['x'] += math.cos(angle) * enemy['speed'] * self.delta_time
            enemy['y'] += math.sin(angle) * enemy['speed'] * self.delta_time
            
    def update_projectiles(self):
        for proj in self.projectiles[:]:
            proj['x'] += math.cos(proj['angle']) * proj['speed'] * self.delta_time
            proj['y'] += math.sin(proj['angle']) * proj['speed'] * self.delta_time
            
            if (proj['x'] < 0 or proj['x'] > self.width or 
                proj['y'] < 0 or proj['y'] > self.height):
                self.projectiles.remove(proj)
                
    def update_essences(self):
        for essence in self.essences[:]:
            essence['timer'] -= self.delta_time
            if essence['timer'] <= 0:
                self.essences.remove(essence)
                
    def update_particles(self):
        for particle in self.particles[:]:
            particle['x'] += particle['vx'] * self.delta_time
            particle['y'] += particle['vy'] * self.delta_time
            particle['life'] -= self.delta_time
            
            if particle['life'] <= 0:
                self.particles.remove(particle)
                
    def check_collisions(self):
        for proj in self.projectiles[:]:
            for enemy in self.enemies[:]:
                dist = math.hypot(proj['x'] - enemy['x'], proj['y'] - enemy['y'])
                if dist < proj['radius'] + enemy['radius']:
                    enemy['health'] -= proj['damage']
                    
                    for _ in range(10):
                        self.particles.append({
                            'x': enemy['x'],
                            'y': enemy['y'],
                            'vx': random.uniform(-100, 100),
                            'vy': random.uniform(-100, 100),
                            'life': 0.3,
                            'max_life': 0.3,
                            'radius': random.uniform(3, 6),
                            'color': enemy['color']
                        })
                        
                    if proj in self.projectiles:
                        self.projectiles.remove(proj)
                        
                    if enemy['health'] <= 0:
                        self.spawn_essence(enemy['x'], enemy['y'], enemy['essence_value'])
                        if enemy in self.enemies:
                            self.enemies.remove(enemy)
                        self.enemies_killed += 1
                    break
                    
        if not self.player['invincible']:
            for enemy in self.enemies:
                dist = math.hypot(self.player['x'] - enemy['x'], self.player['y'] - enemy['y'])
                if dist < self.player['radius'] + enemy['radius']:
                    damage = enemy['damage']
                    if self.player['state'] == PlayerState.SHIELDING:
                        damage = int(damage * 0.3)
                        self.player['mana'] -= 15
                        
                    self.player['health'] -= damage
                    self.player['invincible'] = True
                    self.player['invincible_timer'] = 0.5
                    
                    angle = math.atan2(self.player['y'] - enemy['y'], self.player['x'] - enemy['x'])
                    self.player['x'] += math.cos(angle) * 50
                    self.player['y'] += math.sin(angle) * 50
                    
                    if self.player['health'] <= 0:
                        self.state = GameState.GAME_OVER
                    break
                    
        for essence in self.essences[:]:
            dist = math.hypot(self.player['x'] - essence['x'], self.player['y'] - essence['y'])
            if dist < self.player['radius'] + essence['radius']:
                self.player['essence'] += essence['value']
                self.essences.remove(essence)
                
        for enemy in self.enemies[:]:
            dist = math.hypot(self.crystal['x'] - enemy['x'], self.crystal['y'] - enemy['y'])
            if dist < self.crystal['radius'] + enemy['radius']:
                self.crystal['health'] -= enemy['damage']
                if enemy in self.enemies:
                    self.enemies.remove(enemy)
                    
                if self.crystal['health'] <= 0:
                    self.state = GameState.GAME_OVER
                    
    def spawn_essence(self, x, y, value):
        for _ in range(value):
            self.essences.append({
                'x': x + random.uniform(-20, 20),
                'y': y + random.uniform(-20, 20),
                'radius': 5,
                'value': 1,
                'timer': 10,
                'color': (0, 255, 136)
            })
            
    def spawn_enemy(self):
        side = random.randint(0, 3)
        if side == 0:
            x = random.randint(0, self.width)
            y = -50
        elif side == 1:
            x = self.width + 50
            y = random.randint(0, self.height)
        elif side == 2:
            x = random.randint(0, self.width)
            y = self.height + 50
        else:
            x = -50
            y = random.randint(0, self.height)
            
        enemy_type = random.random()
        
        if enemy_type < 0.6:
            self.enemies.append({
                'x': x,
                'y': y,
                'radius': 15,
                'speed': 150,
                'health': 30,
                'max_health': 30,
                'damage': 10,
                'essence_value': 2,
                'color': (136, 68, 170),
                'type': 'shadow_bat'
            })
        else:
            self.enemies.append({
                'x': x,
                'y': y,
                'radius': 25,
                'speed': 60,
                'health': 80,
                'max_health': 80,
                'damage': 20,
                'essence_value': 5,
                'color': (102, 102, 102),
                'type': 'cursed_golem'
            })
            
    def manage_waves(self):
        if len(self.enemies) == 0:
            self.wave_timer += self.delta_time
            if self.wave_timer > 3:
                self.current_wave += 1
                self.wave_timer = 0
                self.spawn_wave()
        else:
            self.spawn_timer += self.delta_time
            if self.spawn_timer > 0.5 and len(self.enemies) < 3 + self.current_wave * 2:
                self.spawn_enemy()
                self.spawn_timer = 0
                
    def spawn_wave(self):
        enemy_count = 3 + self.current_wave * 2
        for _ in range(enemy_count):
            self.spawn_enemy()
            
    def render(self):
        self.screen.fill((10, 20, 20))
        
        self.render_background()
        self.render_crystal()
        self.render_essences()
        self.render_enemies()
        self.render_projectiles()
        self.render_player()
        self.render_particles()
        self.render_ui()
        
    def render_background(self):
        for _ in range(50):
            x = random.randint(0, self.width)
            y = random.randint(0, self.height)
            radius = random.randint(20, 50)
            pygame.draw.circle(self.screen, (42, 74, 42), (x, y), radius, 0)
            
    def render_crystal(self):
        pygame.draw.circle(self.screen, (102, 204, 255), 
                         (int(self.crystal['x']), int(self.crystal['y'])), 
                         self.crystal['radius'])
        pygame.draw.circle(self.screen, (255, 255, 255), 
                         (int(self.crystal['x']), int(self.crystal['y'])), 
                         self.crystal['radius'], 3)
        
    def render_player(self):
        x = int(self.player['x'])
        y = int(self.player['y'])
        
        if self.player['state'] == PlayerState.SHIELDING:
            shield_surface = pygame.Surface((70, 70), pygame.SRCALPHA)
            pygame.draw.circle(shield_surface, (68, 136, 255, 100), (35, 35), 35)
            pygame.draw.circle(shield_surface, (136, 204, 255, 200), (35, 35), 35, 3)
            self.screen.blit(shield_surface, (x - 35, y - 35))
            
        color = (102, 126, 234)
        if self.player['invincible']:
            color = (255, 100, 100)
            
        pygame.draw.circle(self.screen, color, (x, y), self.player['radius'])
        pygame.draw.circle(self.screen, (255, 255, 255), (x, y - 5), 8)
        
    def render_enemies(self):
        for enemy in self.enemies:
            x = int(enemy['x'])
            y = int(enemy['y'])
            
            pygame.draw.circle(self.screen, enemy['color'], (x, y), enemy['radius'])
            
            if enemy['type'] == 'shadow_bat':
                pygame.draw.circle(self.screen, (255, 0, 0), (x - 5, y - 3), 3)
                pygame.draw.circle(self.screen, (255, 0, 0), (x + 5, y - 3), 3)
            else:
                pygame.draw.circle(self.screen, (0, 255, 0), (x - 8, y - 5), 5)
                pygame.draw.circle(self.screen, (0, 255, 0), (x + 8, y - 5), 5)
                
            health_percent = enemy['health'] / enemy['max_health']
            bar_width = enemy['radius'] * 2
            pygame.draw.rect(self.screen, (100, 0, 0), 
                           (x - bar_width // 2, y - enemy['radius'] - 10, bar_width, 5))
            pygame.draw.rect(self.screen, (0, 255, 0), 
                           (x - bar_width // 2, y - enemy['radius'] - 10, bar_width * health_percent, 5))
            
    def render_projectiles(self):
        for proj in self.projectiles:
            x = int(proj['x'])
            y = int(proj['y'])
            
            pygame.draw.circle(self.screen, proj['color'], (x, y), proj['radius'])
            pygame.draw.circle(self.screen, (255, 204, 0), (x, y), proj['radius'] // 2)
            
    def render_essences(self):
        for essence in self.essences:
            x = int(essence['x'])
            y = int(essence['y'])
            pygame.draw.circle(self.screen, essence['color'], (x, y), essence['radius'])
            
    def render_particles(self):
        for particle in self.particles:
            alpha = int(255 * (particle['life'] / particle['max_life']))
            radius = int(particle['radius'] * (particle['life'] / particle['max_life']))
            
            surface = pygame.Surface((radius * 2, radius * 2), pygame.SRCALPHA)
            color = (*particle['color'], alpha)
            pygame.draw.circle(surface, color, (radius, radius), radius)
            self.screen.blit(surface, (int(particle['x']) - radius, int(particle['y']) - radius))
            
    def render_ui(self):
        self.render_health_bar(20, 20)
        self.render_mana_bar(20, 70)
        self.render_crystal_health_bar(self.width // 2 - 150, 20)
        self.render_essence_display(self.width - 150, 20)
        self.render_wave_display(self.width - 150, 70)
        
    def render_health_bar(self, x, y):
        pygame.draw.rect(self.screen, (51, 51, 51), (x, y, 200, 30), 0, 5)
        health_percent = self.player['health'] / self.player['max_health']
        bar_color = (255, 68, 68) if health_percent > 0.3 else (255, 0, 0)
        pygame.draw.rect(self.screen, bar_color, (x + 2, y + 2, 196 * health_percent, 26), 0, 4)
        
        text = self.font.render(f"❤ {int(self.player['health'])}/{self.player['max_health']}", True, (255, 255, 255))
        self.screen.blit(text, (x + 10, y + 3))
        
    def render_mana_bar(self, x, y):
        pygame.draw.rect(self.screen, (51, 51, 51), (x, y, 200, 30), 0, 5)
        mana_percent = self.player['mana'] / self.player['max_mana']
        pygame.draw.rect(self.screen, (68, 136, 255), (x + 2, y + 2, 196 * mana_percent, 26), 0, 4)
        
        text = self.font.render(f"💧 {int(self.player['mana'])}/{self.player['max_mana']}", True, (255, 255, 255))
        self.screen.blit(text, (x + 10, y + 3))
        
    def render_crystal_health_bar(self, x, y):
        pygame.draw.rect(self.screen, (51, 51, 51), (x, y, 300, 40), 0, 5)
        health_percent = self.crystal['health'] / self.crystal['max_health']
        bar_color = (102, 204, 255) if health_percent > 0.3 else (255, 68, 68)
        pygame.draw.rect(self.screen, bar_color, (x + 2, y + 2, 296 * health_percent, 36), 0, 4)
        
        text = self.font.render(f"💎 核心水晶 {int(self.crystal['health'])}/{self.crystal['max_health']}", True, (255, 255, 255))
        self.screen.blit(text, (x + 10, y + 8))
        
    def render_essence_display(self, x, y):
        pygame.draw.rect(self.screen, (51, 51, 51), (x, y, 130, 40), 0, 5)
        text = self.font.render(f"✨ {self.player['essence']}", True, (0, 255, 136))
        self.screen.blit(text, (x + 10, y + 8))
        
        label = self.font.render("魔法精华", True, (136, 136, 136))
        label = pygame.transform.scale(label, (label.get_width() // 2, label.get_height() // 2))
        self.screen.blit(label, (x + 10, y + 45))
        
    def render_wave_display(self, x, y):
        pygame.draw.rect(self.screen, (51, 51, 51), (x, y, 130, 40), 0, 5)
        text = self.font.render(f"🌊 第 {self.current_wave} 波", True, (255, 170, 0))
        self.screen.blit(text, (x + 10, y + 5))
        
        enemies_left = len(self.enemies)
        label = self.font.render(f"剩余: {enemies_left}", True, (170, 170, 170))
        label = pygame.transform.scale(label, (label.get_width() // 2, label.get_height() // 2))
        self.screen.blit(label, (x + 10, y + 30))
        
    def render_menu(self):
        self.screen.fill((10, 10, 30))
        
        for _ in range(100):
            x = random.randint(0, self.width)
            y = random.randint(0, self.height)
            radius = random.randint(1, 3)
            color = random.choice([(102, 126, 234), (118, 75, 162), (240, 147, 251)])
            surface = pygame.Surface((radius * 2, radius * 2), pygame.SRCALPHA)
            pygame.draw.circle(surface, (*color, 100), (radius, radius), radius)
            self.screen.blit(surface, (x, y))
            
        title = self.large_font.render("永恒守护者", True, (255, 255, 255))
        title_rect = title.get_rect(center=(self.width // 2, self.height // 3))
        self.screen.blit(title, title_rect)
        
        subtitle = self.font.render("ETERNAL GUARDIAN", True, (160, 160, 255))
        subtitle_rect = subtitle.get_rect(center=(self.width // 2, self.height // 3 + 80))
        self.screen.blit(subtitle, subtitle_rect)
        
        start_text = self.font.render("点击任意位置开始游戏", True, (200, 200, 200))
        start_rect = start_text.get_rect(center=(self.width // 2, self.height // 2 + 50))
        self.screen.blit(start_text, start_rect)
        
        controls_text = self.font.render(
            "WASD/方向键:移动 | 鼠标左键:攻击 | 鼠标右键:护盾 | Shift:闪现", 
            True, (136, 136, 136))
        controls_rect = controls_text.get_rect(center=(self.width // 2, self.height - 80))
        self.screen.blit(controls_text, controls_rect)
        
    def render_game_over(self):
        overlay = pygame.Surface((self.width, self.height), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 200))
        self.screen.blit(overlay, (0, 0))
        
        title = self.large_font.render("游戏结束", True, (255, 68, 68))
        title_rect = title.get_rect(center=(self.width // 2, self.height // 2 - 50))
        self.screen.blit(title, title_rect)
        
        stats = self.font.render(f"击杀数: {self.enemies_killed} | 波次: {self.current_wave}", True, (255, 255, 255))
        stats_rect = stats.get_rect(center=(self.width // 2, self.height // 2 + 30))
        self.screen.blit(stats, stats_rect)
        
        restart = self.font.render("点击任意位置重新开始", True, (200, 200, 200))
        restart_rect = restart.get_rect(center=(self.width // 2, self.height // 2 + 80))
        self.screen.blit(restart, restart_rect)

if __name__ == "__main__":
    game = MagicGuardian()
    game.run()
