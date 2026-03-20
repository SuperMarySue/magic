import math
import pygame
from typing import Tuple, Optional, List
from entity import Entity, ParticleSystem
from state_machine import StateMachine, PlayerState
from config import *

class Spell:
    def __init__(self, name: str, damage: int, speed: float, mana_cost: int, 
                 cooldown: float, color: Tuple[int, int, int], size: int = 10):
        self.name = name
        self.damage = damage
        self.speed = speed
        self.mana_cost = mana_cost
        self.cooldown = cooldown
        self.current_cooldown = 0.0
        self.color = color
        self.size = size
        self.active = True
        
    def is_ready(self) -> bool:
        return self.current_cooldown <= 0
    
    def use(self) -> bool:
        if self.is_ready():
            self.current_cooldown = self.cooldown
            return True
        return False
    
    def update(self, dt: float):
        if self.current_cooldown > 0:
            self.current_cooldown -= dt

class Projectile(Entity):
    def __init__(self, x: float, y: float, dx: float, dy: float, 
                 spell: Spell, particle_system: ParticleSystem):
        super().__init__(x, y, spell.size * 2, spell.size * 2)
        self.dx = dx
        self.dy = dy
        self.spell = spell
        self.particle_system = particle_system
        self.damage = spell.damage
        self.color = spell.color
        self.lifetime = 3.0
        self.trail_timer = 0.0
        
        speed = spell.speed
        self.vx = dx * speed
        self.vy = dy * speed
        
    def update(self, dt: float):
        self.x += self.vx
        self.y += self.vy
        
        self.trail_timer += dt
        if self.trail_timer >= 0.02:
            self.trail_timer = 0.0
            self.particle_system.emit(self.x, self.y, self.color, 2, 1.0, 0.3, 4)
            
        self.lifetime -= dt
        if self.lifetime <= 0:
            self.active = False
            
        if not self.is_on_screen(SCREEN_WIDTH + 100, SCREEN_HEIGHT + 100):
            self.active = False
            
    def draw(self, surface: pygame.Surface):
        glow_surface = pygame.Surface((self.spell.size * 4, self.spell.size * 4), pygame.SRCALPHA)
        for i in range(3, 0, -1):
            alpha = 100 // i
            color = (*self.color, alpha)
            pygame.draw.circle(glow_surface, color, 
                             (self.spell.size * 2, self.spell.size * 2), 
                             self.spell.size * i)
        surface.blit(glow_surface, 
                    (int(self.x - self.spell.size * 2), int(self.y - self.spell.size * 2)))
        
        pygame.draw.circle(surface, self.color, (int(self.x), int(self.y)), self.spell.size)
        pygame.draw.circle(surface, (255, 255, 255), (int(self.x), int(self.y)), self.spell.size // 2)

class Player(Entity):
    def __init__(self, x: float, y: float, particle_system: ParticleSystem):
        super().__init__(x, y, 40, 50)
        self.particle_system = particle_system
        self.state_machine = StateMachine(PlayerState.IDLE)
        
        self.max_health = PLAYER_MAX_HEALTH
        self.health = self.max_health
        self.max_mana = PLAYER_MAX_MANA
        self.mana = self.max_mana
        
        self.speed = PLAYER_SPEED
        self.facing_x = 0.0
        self.facing_y = 1.0
        
        self.spells = {
            'fireball': Spell('火球术', FIREBALL_DAMAGE, FIREBALL_SPEED, 
                            FIREBALL_MANA_COST, FIREBALL_COOLDOWN, COLORS['orange'], 12),
            'ice_shard': Spell('冰锥', 20, 14, 12, 0.4, COLORS['cyan'], 8),
            'arcane_missile': Spell('奥术飞弹', 15, 16, 8, 0.2, COLORS['purple'], 6)
        }
        self.current_spell = 'fireball'
        
        self.blink_cooldown = 0.0
        self.shield_cooldown = 0.0
        self.shield_active = False
        self.shield_timer = 0.0
        
        self.invincible = False
        self.invincible_timer = 0.0
        self.hit_cooldown = 0.0
        
        self.essence = 0
        self.elemental_fragments = {'fire': True, 'ice': False, 'arcane': False}
        
        self.projectiles: List[Projectile] = []
        
        self._setup_state_transitions()
        
    def _setup_state_transitions(self):
        self.state_machine.add_transition(PlayerState.IDLE, PlayerState.MOVING)
        self.state_machine.add_transition(PlayerState.IDLE, PlayerState.CASTING)
        self.state_machine.add_transition(PlayerState.IDLE, PlayerState.BLINKING)
        self.state_machine.add_transition(PlayerState.IDLE, PlayerState.SHIELDING)
        self.state_machine.add_transition(PlayerState.IDLE, PlayerState.HIT)
        
        self.state_machine.add_transition(PlayerState.MOVING, PlayerState.IDLE)
        self.state_machine.add_transition(PlayerState.MOVING, PlayerState.CASTING)
        self.state_machine.add_transition(PlayerState.MOVING, PlayerState.BLINKING)
        self.state_machine.add_transition(PlayerState.MOVING, PlayerState.SHIELDING)
        self.state_machine.add_transition(PlayerState.MOVING, PlayerState.HIT)
        
        self.state_machine.add_transition(PlayerState.CASTING, PlayerState.IDLE)
        self.state_machine.add_transition(PlayerState.CASTING, PlayerState.MOVING)
        
        self.state_machine.add_transition(PlayerState.BLINKING, PlayerState.IDLE)
        self.state_machine.add_transition(PlayerState.SHIELDING, PlayerState.IDLE)
        self.state_machine.add_transition(PlayerState.HIT, PlayerState.IDLE)
        
    def handle_input(self, keys, mouse_pos: Tuple[int, int], mouse_buttons):
        if self.state_machine.is_state(PlayerState.HIT):
            return
            
        dx, dy = 0, 0
        if keys[pygame.K_LEFT] or keys[pygame.K_a]:
            dx -= 1
        if keys[pygame.K_RIGHT] or keys[pygame.K_d]:
            dx += 1
        if keys[pygame.K_UP] or keys[pygame.K_w]:
            dy -= 1
        if keys[pygame.K_DOWN] or keys[pygame.K_s]:
            dy += 1
            
        if dx != 0 or dy != 0:
            length = math.sqrt(dx * dx + dy * dy)
            dx /= length
            dy /= length
            self.facing_x = dx
            self.facing_y = dy
            
            if not self.state_machine.is_state(PlayerState.BLINKING):
                self.move(dx * self.speed, dy * self.speed)
                self.state_machine.change_state(PlayerState.MOVING)
        else:
            if self.state_machine.is_state(PlayerState.MOVING):
                self.state_machine.change_state(PlayerState.IDLE)
                
        mx, my = mouse_pos
        angle = math.atan2(my - self.y, mx - self.x)
        self.aim_x = math.cos(angle)
        self.aim_y = math.sin(angle)
        
        if mouse_buttons[0]:
            self.cast_spell(self.aim_x, self.aim_y)
            
        if mouse_buttons[2]:
            self.activate_shield()
            
    def handle_blink(self, keys):
        if keys[pygame.K_LSHIFT] or keys[pygame.K_RSHIFT]:
            self.blink()
            
    def blink(self):
        if self.blink_cooldown <= 0 and self.mana >= BLINK_MANA_COST:
            if self.facing_x == 0 and self.facing_y == 0:
                self.facing_y = 1
                
            self.particle_system.emit(self.x, self.y, COLORS['purple'], 15, 4.0, 0.5, 5)
            
            self.x += self.facing_x * BLINK_DISTANCE
            self.y += self.facing_y * BLINK_DISTANCE
            
            self.x = max(20, min(SCREEN_WIDTH - 20, self.x))
            self.y = max(20, min(SCREEN_HEIGHT - 20, self.y))
            
            self.particle_system.emit(self.x, self.y, COLORS['purple'], 15, 4.0, 0.5, 5)
            
            self.mana -= BLINK_MANA_COST
            self.blink_cooldown = BLINK_COOLDOWN
            self.invincible = True
            self.invincible_timer = 0.2
            
            self.state_machine.change_state(PlayerState.BLINKING)
            
    def cast_spell(self, dx: float, dy: float):
        spell = self.spells[self.current_spell]
        if spell.is_ready() and self.mana >= spell.mana_cost:
            self.mana -= spell.mana_cost
            spell.use()
            
            projectile = Projectile(self.x, self.y, dx, dy, spell, self.particle_system)
            self.projectiles.append(projectile)
            
            self.state_machine.change_state(PlayerState.CASTING)
            
    def activate_shield(self):
        if self.shield_cooldown <= 0 and self.mana >= SHIELD_MANA_COST:
            self.mana -= SHIELD_MANA_COST
            self.shield_active = True
            self.shield_timer = SHIELD_DURATION
            self.shield_cooldown = SHIELD_COOLDOWN
            self.state_machine.change_state(PlayerState.SHIELDING)
            
    def take_damage(self, damage: int):
        if self.invincible:
            return 0
            
        if self.shield_active:
            damage = int(damage * (1 - SHIELD_DAMAGE_REDUCTION))
            
        self.health -= damage
        self.invincible = True
        self.invincible_timer = 1.0
        self.hit_cooldown = 0.5
        self.state_machine.change_state(PlayerState.HIT)
        
        self.particle_system.emit(self.x, self.y, COLORS['red'], 10, 3.0, 0.4, 4)
        
        if self.health <= 0:
            self.health = 0
            self.state_machine.change_state(PlayerState.DEAD)
            
        return damage
        
    def heal(self, amount: int):
        self.health = min(self.max_health, self.health + amount)
        
    def restore_mana(self, amount: float):
        self.mana = min(self.max_mana, self.mana + amount)
        
    def add_essence(self, amount: int):
        self.essence += amount
        
    def update(self, dt: float):
        self.state_machine.update(dt)
        
        if self.mana < self.max_mana:
            self.mana = min(self.max_mana, self.mana + MANA_REGEN_RATE * dt * 10)
            
        for spell in self.spells.values():
            spell.update(dt)
            
        if self.blink_cooldown > 0:
            self.blink_cooldown -= dt
            
        if self.shield_cooldown > 0:
            self.shield_cooldown -= dt
            
        if self.shield_active:
            self.shield_timer -= dt
            if self.shield_timer <= 0:
                self.shield_active = False
            else:
                self.mana -= SHIELD_MANA_COST * dt / SHIELD_DURATION
                if self.mana <= 0:
                    self.mana = 0
                    self.shield_active = False
                    
        if self.invincible:
            self.invincible_timer -= dt
            if self.invincible_timer <= 0:
                self.invincible = False
                
        if self.hit_cooldown > 0:
            self.hit_cooldown -= dt
            
        for projectile in self.projectiles:
            projectile.update(dt)
        self.projectiles = [p for p in self.projectiles if p.active]
        
        if (self.state_machine.is_state(PlayerState.CASTING) and 
            self.state_machine.get_state_time() > 0.15):
            self.state_machine.change_state(PlayerState.IDLE)
            
        if (self.state_machine.is_state(PlayerState.BLINKING) and 
            self.state_machine.get_state_time() > 0.1):
            self.state_machine.change_state(PlayerState.IDLE)
            
        if (self.state_machine.is_state(PlayerState.SHIELDING) and 
            not self.shield_active):
            self.state_machine.change_state(PlayerState.IDLE)
            
        if (self.state_machine.is_state(PlayerState.HIT) and 
            self.hit_cooldown <= 0):
            self.state_machine.change_state(PlayerState.IDLE)
            
    def draw(self, surface: pygame.Surface):
        if self.invincible and int(self.invincible_timer * 10) % 2 == 0:
            return
            
        body_color = COLORS['blue']
        robe_color = COLORS['purple']
        
        pygame.draw.ellipse(surface, robe_color, 
                           (self.x - 15, self.y - 10, 30, 40))
        
        pygame.draw.circle(surface, body_color, (int(self.x), int(self.y - 20)), 15)
        
        hat_points = [
            (self.x, self.y - 50),
            (self.x - 15, self.y - 25),
            (self.x + 15, self.y - 25)
        ]
        pygame.draw.polygon(surface, COLORS['purple'], hat_points)
        pygame.draw.circle(surface, COLORS['yellow'], (int(self.x), int(self.y - 50)), 5)
        
        eye_color = COLORS['white']
        pygame.draw.circle(surface, eye_color, (int(self.x - 5), int(self.y - 22)), 3)
        pygame.draw.circle(surface, eye_color, (int(self.x + 5), int(self.y - 22)), 3)
        
        staff_x = self.x + 18
        staff_y = self.y - 5
        pygame.draw.line(surface, (139, 90, 43), 
                        (staff_x, staff_y - 30), (staff_x, staff_y + 20), 4)
        pygame.draw.circle(surface, COLORS['cyan'], (int(staff_x), int(staff_y - 35)), 8)
        
        if self.shield_active:
            shield_alpha = int(150 + 50 * math.sin(pygame.time.get_ticks() * 0.01))
            shield_surface = pygame.Surface((80, 80), pygame.SRCALPHA)
            pygame.draw.circle(shield_surface, (*COLORS['cyan'], shield_alpha), (40, 40), 35)
            pygame.draw.circle(shield_surface, (*COLORS['white'], 100), (40, 40), 35, 2)
            surface.blit(shield_surface, (int(self.x - 40), int(self.y - 40)))
            
        for projectile in self.projectiles:
            projectile.draw(surface)
            
    def draw_ui(self, surface: pygame.Surface):
        bar_width = 200
        bar_height = 20
        x = 20
        y = 20
        
        pygame.draw.rect(surface, COLORS['dark_purple'], (x - 2, y - 2, bar_width + 4, bar_height + 4))
        health_width = int(bar_width * self.health / self.max_health)
        pygame.draw.rect(surface, COLORS['red'], (x, y, health_width, bar_height))
        pygame.draw.rect(surface, COLORS['white'], (x, y, bar_width, bar_height), 2)
        
        font = pygame.font.Font(None, 24)
        health_text = font.render(f'{int(self.health)}/{self.max_health}', True, COLORS['white'])
        surface.blit(health_text, (x + bar_width // 2 - health_text.get_width() // 2, y + 2))
        
        y += 30
        pygame.draw.rect(surface, COLORS['dark_purple'], (x - 2, y - 2, bar_width + 4, bar_height + 4))
        mana_width = int(bar_width * self.mana / self.max_mana)
        pygame.draw.rect(surface, COLORS['blue'], (x, y, mana_width, bar_height))
        pygame.draw.rect(surface, COLORS['white'], (x, y, bar_width, bar_height), 2)
        
        mana_text = font.render(f'{int(self.mana)}/{self.max_mana}', True, COLORS['white'])
        surface.blit(mana_text, (x + bar_width // 2 - mana_text.get_width() // 2, y + 2))
        
        y += 35
        essence_text = font.render(f'魔法精华: {self.essence}', True, COLORS['yellow'])
        surface.blit(essence_text, (x, y))
        
        spell = self.spells[self.current_spell]
        cooldown_pct = spell.current_cooldown / spell.cooldown if spell.cooldown > 0 else 0
        
        spell_x = SCREEN_WIDTH // 2 - 40
        spell_y = SCREEN_HEIGHT - 80
        
        pygame.draw.circle(surface, COLORS['dark_purple'], (spell_x, spell_y), 30)
        pygame.draw.circle(surface, spell.color, (spell_x, spell_y), 25)
        
        if cooldown_pct > 0:
            start_angle = -math.pi / 2
            end_angle = start_angle + 2 * math.pi * cooldown_pct
            points = [(spell_x, spell_y)]
            for i in range(int(cooldown_pct * 30) + 1):
                angle = start_angle + (end_angle - start_angle) * i / 30
                points.append((spell_x + 25 * math.cos(angle), 
                              spell_y + 25 * math.sin(angle)))
            if len(points) > 2:
                pygame.draw.polygon(surface, (*COLORS['black'], 150), points)
                
        pygame.draw.circle(surface, COLORS['white'], (spell_x, spell_y), 30, 2)
        
        spell_name = font.render(spell.name, True, COLORS['white'])
        surface.blit(spell_name, (spell_x - spell_name.get_width() // 2, spell_y + 35))
        
        blink_x = spell_x + 80
        pygame.draw.circle(surface, COLORS['dark_purple'], (blink_x, spell_y), 30)
        if self.blink_cooldown > 0:
            pygame.draw.circle(surface, COLORS['dark_blue'], (blink_x, spell_y), 25)
            cd_text = font.render(f'{self.blink_cooldown:.1f}', True, COLORS['white'])
            surface.blit(cd_text, (blink_x - cd_text.get_width() // 2, spell_y - 8))
        else:
            pygame.draw.circle(surface, COLORS['purple'], (blink_x, spell_y), 25)
        pygame.draw.circle(surface, COLORS['white'], (blink_x, spell_y), 30, 2)
        
        blink_text = font.render('闪现', True, COLORS['white'])
        surface.blit(blink_text, (blink_x - blink_text.get_width() // 2, spell_y + 35))
        
        shield_x = spell_x - 80
        pygame.draw.circle(surface, COLORS['dark_purple'], (shield_x, spell_y), 30)
        if self.shield_cooldown > 0:
            pygame.draw.circle(surface, COLORS['dark_blue'], (shield_x, spell_y), 25)
            cd_text = font.render(f'{self.shield_cooldown:.1f}', True, COLORS['white'])
            surface.blit(cd_text, (shield_x - cd_text.get_width() // 2, shield_y - 8))
        else:
            pygame.draw.circle(surface, COLORS['cyan'], (shield_x, spell_y), 25)
        pygame.draw.circle(surface, COLORS['white'], (shield_x, spell_y), 30, 2)
        
        shield_text = font.render('护盾', True, COLORS['white'])
        surface.blit(shield_text, (shield_x - shield_text.get_width() // 2, spell_y + 35))
