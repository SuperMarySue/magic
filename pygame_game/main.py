import pygame
import sys
import math
from typing import List, Optional

from config import *
from state_machine import GameState, GameStateManager
from entity import ParticleSystem
from player import Player
from enemy import Enemy
from crystal import CoreCrystal
from area import Area

class Game:
    def __init__(self):
        pygame.init()
        pygame.mixer.init()
        
        self.screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
        pygame.display.set_caption('永恒守护者 - Eternal Guardian')
        self.clock = pygame.time.Clock()
        
        self.state_manager = GameStateManager()
        self.particle_system = ParticleSystem()
        
        self.player: Optional[Player] = None
        self.crystal: Optional[CoreCrystal] = None
        self.current_area: Optional[Area] = None
        self.areas: List[str] = ['forest', 'mountain', 'swamp']
        self.current_area_index = 0
        
        self.difficulty = 'normal'
        self.total_kills = 0
        self.game_time = 0.0
        self.survival_time = 0.0
        
        self.transition_alpha = 0
        self.transitioning = False
        self.transition_target = None
        
        self.font_large = pygame.font.Font(None, 72)
        self.font_medium = pygame.font.Font(None, 48)
        self.font_small = pygame.font.Font(None, 32)
        
        self.menu_selection = 0
        self.menu_options = ['开始游戏', '选择难度', '设置', '退出']
        
        self.running = True
        
    def new_game(self):
        self.particle_system.clear()
        
        self.player = Player(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2, self.particle_system)
        self.crystal = CoreCrystal(SCREEN_WIDTH // 2, SCREEN_HEIGHT - 100, self.particle_system)
        
        self.current_area_index = 0
        self.current_area = Area(self.areas[0], self.particle_system)
        
        self.total_kills = 0
        self.game_time = 0.0
        self.survival_time = 0.0
        
        self.state_manager.change_state(GameState.PLAYING)
        
    def handle_events(self):
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False
                
            elif event.type == pygame.KEYDOWN:
                if self.state_manager.get_state() == GameState.TITLE_MENU:
                    self._handle_menu_input(event.key)
                elif self.state_manager.get_state() == GameState.PLAYING:
                    if event.key == pygame.K_ESCAPE:
                        self.state_manager.change_state(GameState.PAUSED)
                    elif event.key == pygame.K_1:
                        if self.player:
                            self.player.current_spell = 'fireball'
                    elif event.key == pygame.K_2:
                        if self.player and self.player.elemental_fragments.get('ice', False):
                            self.player.current_spell = 'ice_shard'
                    elif event.key == pygame.K_3:
                        if self.player and self.player.elemental_fragments.get('arcane', False):
                            self.player.current_spell = 'arcane_missile'
                    elif event.key == pygame.K_e:
                        self._handle_interaction()
                elif self.state_manager.get_state() == GameState.PAUSED:
                    if event.key == pygame.K_ESCAPE:
                        self.state_manager.change_state(GameState.PLAYING)
                    elif event.key == pygame.K_UP:
                        self.menu_selection = (self.menu_selection - 1) % 3
                    elif event.key == pygame.K_DOWN:
                        self.menu_selection = (self.menu_selection + 1) % 3
                    elif event.key == pygame.K_RETURN:
                        if self.menu_selection == 0:
                            self.state_manager.change_state(GameState.PLAYING)
                        elif self.menu_selection == 1:
                            self.state_manager.change_state(GameState.TITLE_MENU)
                        elif self.menu_selection == 2:
                            self.running = False
                elif self.state_manager.get_state() == GameState.GAME_OVER:
                    if event.key == pygame.K_RETURN:
                        self.new_game()
                    elif event.key == pygame.K_ESCAPE:
                        self.state_manager.change_state(GameState.TITLE_MENU)
                elif self.state_manager.get_state() == GameState.VICTORY:
                    if event.key == pygame.K_RETURN or event.key == pygame.K_ESCAPE:
                        self.state_manager.change_state(GameState.TITLE_MENU)
                        
            elif event.type == pygame.MOUSEBUTTONDOWN:
                if self.state_manager.get_state() == GameState.TITLE_MENU:
                    self._handle_menu_click(event.pos)
                    
    def _handle_menu_input(self, key):
        if key == pygame.K_UP:
            self.menu_selection = (self.menu_selection - 1) % len(self.menu_options)
        elif key == pygame.K_DOWN:
            self.menu_selection = (self.menu_selection + 1) % len(self.menu_options)
        elif key == pygame.K_RETURN:
            self._select_menu_option()
            
    def _handle_menu_click(self, pos):
        y_start = 350
        for i, option in enumerate(self.menu_options):
            text = self.font_medium.render(option, True, COLORS['white'])
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, y_start + i * 60))
            if text_rect.collidepoint(pos):
                self.menu_selection = i
                self._select_menu_option()
                break
                
    def _select_menu_option(self):
        if self.menu_selection == 0:
            self.new_game()
        elif self.menu_selection == 1:
            if self.difficulty == 'easy':
                self.difficulty = 'normal'
            elif self.difficulty == 'normal':
                self.difficulty = 'hard'
            else:
                self.difficulty = 'easy'
        elif self.menu_selection == 2:
            pass
        elif self.menu_selection == 3:
            self.running = False
            
    def _handle_interaction(self):
        pass
        
    def update(self, dt: float):
        self.state_manager.update(dt)
        
        if self.state_manager.get_state() == GameState.PLAYING:
            self.game_time += dt
            self.survival_time += dt
            
            keys = pygame.key.get_pressed()
            mouse_buttons = pygame.mouse.get_pressed()
            mouse_pos = pygame.mouse.get_pos()
            
            self.player.handle_input(keys, mouse_pos, mouse_buttons)
            self.player.handle_blink(keys)
            
            self.player.update(dt)
            self.crystal.update(dt)
            self.current_area.update(dt, self.player, self.crystal)
            
            self.current_area.check_collisions(self.player, self.crystal)
            
            self.particle_system.update(dt)
            
            self.total_kills += self.current_area.enemies_killed
            self.current_area.enemies_killed = 0
            
            if self.crystal.is_destroyed() or self.player.health <= 0:
                self.state_manager.change_state(GameState.GAME_OVER)
                
            if self.current_area.is_cleared():
                self.current_area_index += 1
                if self.current_area_index >= len(self.areas):
                    self.state_manager.change_state(GameState.VICTORY)
                else:
                    self.transitioning = True
                    self.transition_target = self.areas[self.current_area_index]
                    self.state_manager.change_state(GameState.AREA_TRANSITION)
                    
        elif self.state_manager.get_state() == GameState.AREA_TRANSITION:
            self.transition_alpha += 5
            if self.transition_alpha >= 255:
                self.current_area = Area(self.transition_target, self.particle_system)
                self.transition_alpha = 255
            if self.transition_alpha >= 255:
                self.transition_alpha -= 5
                if self.transition_alpha <= 0:
                    self.transitioning = False
                    self.state_manager.change_state(GameState.PLAYING)
                    
    def draw(self):
        if self.state_manager.get_state() == GameState.TITLE_MENU:
            self._draw_title_menu()
        elif self.state_manager.get_state() == GameState.PLAYING:
            self._draw_game()
        elif self.state_manager.get_state() == GameState.PAUSED:
            self._draw_game()
            self._draw_pause_menu()
        elif self.state_manager.get_state() == GameState.GAME_OVER:
            self._draw_game_over()
        elif self.state_manager.get_state() == GameState.VICTORY:
            self._draw_victory()
        elif self.state_manager.get_state() == GameState.AREA_TRANSITION:
            self._draw_game()
            self._draw_transition()
            
        pygame.display.flip()
        
    def _draw_title_menu(self):
        self.screen.fill(COLORS['dark_purple'])
        
        title = self.font_large.render('永恒守护者', True, COLORS['cyan'])
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 150))
        self.screen.blit(title, title_rect)
        
        subtitle = self.font_medium.render('Eternal Guardian', True, COLORS['white'])
        subtitle_rect = subtitle.get_rect(center=(SCREEN_WIDTH // 2, 220))
        self.screen.blit(subtitle, subtitle_rect)
        
        for i, option in enumerate(self.menu_options):
            if i == 1:
                option_text = f'{option} ({self.difficulty})'
            else:
                option_text = option
                
            color = COLORS['yellow'] if i == self.menu_selection else COLORS['white']
            text = self.font_medium.render(option_text, True, color)
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, 350 + i * 60))
            self.screen.blit(text, text_rect)
            
        controls = [
            'WASD/方向键 - 移动',
            '鼠标左键 - 发射法术',
            '鼠标右键 - 护盾',
            'Shift - 闪现',
            'ESC - 暂停'
        ]
        
        for i, ctrl in enumerate(controls):
            text = self.font_small.render(ctrl, True, COLORS['white'])
            self.screen.blit(text, (50, SCREEN_HEIGHT - 180 + i * 30))
            
    def _draw_game(self):
        self.current_area.draw(self.screen)
        
        self.crystal.draw(self.screen)
        self.player.draw(self.screen)
        
        self.particle_system.draw(self.screen)
        
        self.player.draw_ui(self.screen)
        self.current_area.draw_ui(self.screen)
        
        area_name = self.font_small.render(f'区域: {self.current_area.name}', True, COLORS['white'])
        self.screen.blit(area_name, (SCREEN_WIDTH - 200, 100))
        
    def _draw_pause_menu(self):
        overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 150))
        self.screen.blit(overlay, (0, 0))
        
        title = self.font_large.render('暂停', True, COLORS['white'])
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 200))
        self.screen.blit(title, title_rect)
        
        options = ['继续游戏', '返回标题', '退出游戏']
        for i, option in enumerate(options):
            color = COLORS['yellow'] if i == self.menu_selection else COLORS['white']
            text = self.font_medium.render(option, True, color)
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, 350 + i * 60))
            self.screen.blit(text, text_rect)
            
    def _draw_game_over(self):
        self.screen.fill(COLORS['dark_purple'])
        
        title = self.font_large.render('游戏结束', True, COLORS['red'])
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 150))
        self.screen.blit(title, title_rect)
        
        stats = [
            f'生存时间: {int(self.survival_time // 60)}分{int(self.survival_time % 60)}秒',
            f'击杀敌人: {self.total_kills}',
            f'魔法精华: {self.player.essence if self.player else 0}'
        ]
        
        for i, stat in enumerate(stats):
            text = self.font_medium.render(stat, True, COLORS['white'])
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, 280 + i * 50))
            self.screen.blit(text, text_rect)
            
        retry = self.font_medium.render('按 Enter 重试', True, COLORS['yellow'])
        retry_rect = retry.get_rect(center=(SCREEN_WIDTH // 2, 500))
        self.screen.blit(retry, retry_rect)
        
        menu = self.font_small.render('按 ESC 返回标题', True, COLORS['white'])
        menu_rect = menu.get_rect(center=(SCREEN_WIDTH // 2, 560))
        self.screen.blit(menu, menu_rect)
        
    def _draw_victory(self):
        self.screen.fill(COLORS['dark_blue'])
        
        title = self.font_large.render('胜利!', True, COLORS['yellow'])
        title_rect = title.get_rect(center=(SCREEN_WIDTH // 2, 100))
        self.screen.blit(title, title_rect)
        
        subtitle = self.font_medium.render('传奇守护者', True, COLORS['cyan'])
        subtitle_rect = subtitle.get_rect(center=(SCREEN_WIDTH // 2, 170))
        self.screen.blit(subtitle, subtitle_rect)
        
        stats = [
            f'总游戏时间: {int(self.game_time // 60)}分{int(self.game_time % 60)}秒',
            f'总击杀数: {self.total_kills}',
            f'收集魔法精华: {self.player.essence if self.player else 0}',
            f'净化区域: 3/3'
        ]
        
        for i, stat in enumerate(stats):
            text = self.font_medium.render(stat, True, COLORS['white'])
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, 280 + i * 50))
            self.screen.blit(text, text_rect)
            
        rating = 'S' if self.total_kills > 100 else 'A' if self.total_kills > 50 else 'B'
        rating_text = self.font_large.render(f'评分: {rating}', True, COLORS['yellow'])
        rating_rect = rating_text.get_rect(center=(SCREEN_WIDTH // 2, 500))
        self.screen.blit(rating_text, rating_rect)
        
        continue_text = self.font_medium.render('按 Enter 返回标题', True, COLORS['white'])
        continue_rect = continue_text.get_rect(center=(SCREEN_WIDTH // 2, 600))
        self.screen.blit(continue_text, continue_rect)
        
    def _draw_transition(self):
        overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, self.transition_alpha))
        self.screen.blit(overlay, (0, 0))
        
        if self.transition_target:
            area_name = AREAS[self.transition_target]['name']
            text = self.font_large.render(f'进入: {area_name}', True, COLORS['white'])
            text_rect = text.get_rect(center=(SCREEN_WIDTH // 2, SCREEN_HEIGHT // 2))
            text.set_alpha(255 - self.transition_alpha if self.transition_alpha < 128 
                          else self.transition_alpha)
            self.screen.blit(text, text_rect)
            
    def run(self):
        while self.running:
            dt = self.clock.tick(FPS) / 1000.0
            
            self.handle_events()
            self.update(dt)
            self.draw()
            
        pygame.quit()
        sys.exit()

if __name__ == '__main__':
    game = Game()
    game.run()
