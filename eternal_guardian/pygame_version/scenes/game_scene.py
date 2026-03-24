"""
游戏主场景 - 核心游戏循环
"""
import pygame
import random
import math
from config import SCREEN_WIDTH, SCREEN_HEIGHT, FPS, COLORS, REGIONS, CONTROLS
from entities.mage import Mage
from entities.crystal import Crystal
from entities.enemy import Enemy
from entities.spell import SpellProjectile, MagicEssence
from systems.game_state import StateManager, GameState, RegionManager, WaveManager, UpgradeManager
from systems.ui import UIManager
from utils.particles import ParticleSystem, WeatherSystem


class GameScene:
    """游戏主场景"""
    def __init__(self, screen):
        self.screen = screen
        self.clock = pygame.time.Clock()
        self.running = True
        
        # 系统
        self.state_manager = StateManager()
        self.region_manager = RegionManager()
        self.wave_manager = WaveManager()
        self.upgrade_manager = UpgradeManager()
        self.ui_manager = UIManager(SCREEN_WIDTH, SCREEN_HEIGHT)
        self.particle_system = ParticleSystem()
        self.weather_system = WeatherSystem('rain')
        
        # 游戏对象
        self.mage = None
        self.crystal = None
        self.enemies = []
        self.spells = []
        self.essences = []
        self.obstacles = []
        
        # 相机
        self.camera_x = 0
        self.camera_y = 0
        
        # 游戏统计
        self.start_time = 0
        self.total_kills = 0
        self.survival_time = 0
        
        # 初始化
        self._init_game()
        
        # 直接进入游戏状态（跳过标题画面，便于测试）
        self.state_manager.change_state(GameState.PLAYING)
        
    def _init_game(self):
        """初始化游戏"""
        region = self.region_manager.get_current_region()
        
        # 创建法师
        self.mage = Mage(region['width'] // 2, region['height'] // 2)
        
        # 创建核心水晶dhttps://github.com/SuperMarySue/magic
        self.crystal = Crystal(region['width'] // 2, region['height'] // 2 - 200)
        
        # 生成障碍物
        self._generate_obstacles()
        
        # 设置天气
        self.weather_system.set_weather(region['weather'])
        
        # 应用升级
        self.upgrade_manager.apply_upgrades(self.mage)
        
        # 开始波次
        self.wave_manager.start()
        
        # 记录开始时间
        self.start_time = pygame.time.get_ticks()
        
    def _generate_obstacles(self):
        """生成地图障碍物"""
        region = self.region_manager.get_current_region()
        self.obstacles = []
        
        # 随机生成一些障碍物
        for _ in range(20):
            x = random.randint(100, region['width'] - 100)
            y = random.randint(100, region['height'] - 100)
            width = random.randint(50, 150)
            height = random.randint(50, 150)
            
            # 确保障碍物不会生成在玩家或水晶附近
            dist_to_mage = math.sqrt((x - self.mage.x)**2 + (y - self.mage.y)**2)
            dist_to_crystal = math.sqrt((x - self.crystal.x)**2 + (y - self.crystal.y)**2)
            
            if dist_to_mage > 200 and dist_to_crystal > 200:
                self.obstacles.append(pygame.Rect(x, y, width, height))
                
    def run(self):
        """主游戏循环"""
        while self.running:
            dt = self.clock.tick(FPS) / 1000.0  # 转换为秒
            
            # 事件处理
            self._handle_events()
            
            # 更新
            current_state = self.state_manager.get_state()
            if current_state == GameState.PLAYING:
                self._update(dt)
            elif current_state == GameState.TITLE:
                pass  # 标题画面更新
            elif current_state == GameState.GAME_OVER:
                self.survival_time = (pygame.time.get_ticks() - self.start_time) / 1000
                
            # 绘制
            self._draw()
            
            pygame.display.flip()
            
    def _handle_events(self):
        """处理事件"""
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False
            elif event.type == pygame.KEYDOWN:
                self._handle_keydown(event.key)
            elif event.type == pygame.MOUSEBUTTONDOWN:
                self._handle_mouse_click(event.button)
                
    def _handle_keydown(self, key):
        """处理按键"""
        current_state = self.state_manager.get_state()
        
        if key == pygame.K_ESCAPE:
            if current_state == GameState.PLAYING:
                self.state_manager.change_state(GameState.PAUSED)
            elif current_state == GameState.PAUSED:
                self.state_manager.change_state(GameState.PLAYING)
        elif key == pygame.K_r and current_state == GameState.GAME_OVER:
            self._restart_game()
        elif key == pygame.K_RETURN and current_state == GameState.TITLE:
            self.state_manager.change_state(GameState.PLAYING)
        elif key == pygame.K_1:
            self.mage.switch_spell('fireball')
        elif key == pygame.K_2:
            self.mage.switch_spell('ice_spike')
        elif key == pygame.K_3:
            self.mage.switch_spell('arcane_missile')
            
    def _handle_mouse_click(self, button):
        """处理鼠标点击"""
        if self.state_manager.get_state() != GameState.PLAYING:
            return
            
        if button == CONTROLS['cast_main_button']:  # 左键 - 施法
            mouse_pos = pygame.mouse.get_pos()
            world_x = mouse_pos[0] + self.camera_x
            world_y = mouse_pos[1] + self.camera_y
            
            spell = self.mage.cast_spell(world_x, world_y, self.enemies)
            if spell:
                self.spells.append(spell)
                
    def _update(self, dt):
        """更新游戏状态"""
        # 获取输入
        keys = pygame.key.get_pressed()
        mouse_pos = pygame.mouse.get_pos()
        mouse_buttons = pygame.mouse.get_pressed()
        
        # 更新相机
        self._update_camera()
        
        # 更新法师
        self.mage.update(dt, keys, mouse_pos, mouse_buttons, self.obstacles, 
                        self.enemies, self.particle_system)
        
        # 更新水晶
        self.crystal.update(dt)
        
        # 更新敌人
        for enemy in self.enemies[:]:
            enemy.update(dt, self.mage, self.crystal, self.obstacles, self.enemies)
            
            # 检查与法师的碰撞
            if enemy.alive and enemy.get_rect().colliderect(self.mage.get_rect()):
                if not self.mage.invincible:
                    knockback_x = (self.mage.x - enemy.x) / 10
                    knockback_y = (self.mage.y - enemy.y) / 10
                    self.mage.take_damage(enemy.damage, knockback_x, knockback_y)
                    
            # 检查与水晶的碰撞
            if enemy.alive and enemy.get_rect().colliderect(self.crystal.get_rect()):
                if enemy.attack_timer <= 0:
                    self.crystal.take_damage(enemy.damage)
                    enemy.attack_timer = enemy.attack_cooldown
                    
            # 移除死亡的敌人
            if not enemy.alive:
                self.enemies.remove(enemy)
                self.total_kills += 1
                self.region_manager.defeat_enemy()
                
                # 掉落魔法精华
                for _ in range(enemy.exp // 2):
                    essence = MagicEssence(
                        enemy.x + random.uniform(-20, 20),
                        enemy.y + random.uniform(-20, 20),
                        1
                    )
                    self.essences.append(essence)
                    
                # 死亡特效
                self.particle_system.spawn_death_effect(enemy.x, enemy.y, enemy.color)
                
        # 更新法术
        for spell in self.spells[:]:
            spell.update(dt, self.enemies, self.particle_system)
            
            # 检查碰撞
            for enemy in self.enemies:
                if enemy.alive and spell.get_rect().colliderect(enemy.get_rect()):
                    enemy.take_damage(spell.damage, spell.spell_type)
                    spell.alive = False
                    self.particle_system.spawn_spell_effect(spell.x, spell.y, spell.spell_type)
                    break
                    
            if not spell.alive:
                self.spells.remove(spell)
                
        # 更新魔法精华
        for essence in self.essences[:]:
            essence.update(dt, self.mage)
            
            # 收集
            if essence.get_rect().colliderect(self.mage.get_rect()):
                self.mage.collect_essence(essence.amount)
                self.essences.remove(essence)
                
            if not essence.alive:
                self.essences.remove(essence)
                
        # 更新粒子
        self.particle_system.update(dt)
        
        # 更新天气
        self.weather_system.update(dt, SCREEN_WIDTH, SCREEN_HEIGHT, self.camera_x, self.camera_y)
        
        # 更新波次
        self.wave_manager.update(dt, self._spawn_enemy)
        
        # 检查游戏结束 - 水晶或法师死亡
        if self.crystal.health <= 0 or self.mage.health <= 0:
            self.state_manager.change_state(GameState.GAME_OVER)
            
        # 检查区域完成
        if self.region_manager.is_region_cleared():
            if self.region_manager.can_advance():
                self._advance_region()
            else:
                # 最终胜利
                self.state_manager.change_state(GameState.VICTORY, {
                    'time': (pygame.time.get_ticks() - self.start_time) / 1000,
                    'kills': self.total_kills
                })
                
    def _update_camera(self):
        """更新相机位置"""
        # 相机跟随玩家
        target_x = self.mage.x - SCREEN_WIDTH // 2
        target_y = self.mage.y - SCREEN_HEIGHT // 2
        
        # 平滑跟随
        self.camera_x += (target_x - self.camera_x) * 0.1
        self.camera_y += (target_y - self.camera_y) * 0.1
        
        # 限制相机范围
        region = self.region_manager.get_current_region()
        self.camera_x = max(0, min(self.camera_x, region['width'] - SCREEN_WIDTH))
        self.camera_y = max(0, min(self.camera_y, region['height'] - SCREEN_HEIGHT))
        
    def _spawn_enemy(self):
        """生成敌人"""
        region = self.region_manager.get_current_region()
        
        # 在玩家周围随机位置生成
        angle = random.uniform(0, math.pi * 2)
        distance = random.uniform(400, 600)
        x = self.mage.x + math.cos(angle) * distance
        y = self.mage.y + math.sin(angle) * distance
        
        # 确保在地图范围内
        x = max(50, min(x, region['width'] - 50))
        y = max(50, min(y, region['height'] - 50))
        
        # 选择敌人类型
        if self.region_manager.current_region == 'swamp':
            enemy_type = random.choice(['shadow_bat', 'cursed_golem', 'shadow_bat'])
        elif self.region_manager.current_region == 'mountain':
            enemy_type = random.choice(['shadow_bat', 'cursed_golem'])
        else:
            enemy_type = 'shadow_bat'
            
        enemy = Enemy(x, y, enemy_type)
        self.enemies.append(enemy)
        
    def _advance_region(self):
        """进入下一区域"""
        self.region_manager.advance_region()
        
        # 重新初始化
        region = self.region_manager.get_current_region()
        self.mage.x = region['width'] // 2
        self.mage.y = region['height'] // 2
        self.crystal.x = region['width'] // 2
        self.crystal.y = region['height'] // 2 - 200
        self.crystal.health = self.crystal.max_health
        
        self.enemies.clear()
        self.spells.clear()
        self.essences.clear()
        self._generate_obstacles()
        self.weather_system.set_weather(region['weather'])
        
    def _restart_game(self):
        """重新开始游戏"""
        self.region_manager = RegionManager()
        self.wave_manager = WaveManager()
        self.particle_system.clear()
        self.total_kills = 0
        self.start_time = pygame.time.get_ticks()
        self._init_game()
        self.state_manager.change_state(GameState.PLAYING)
        
    def _draw(self):
        """绘制游戏画面"""
        current_state = self.state_manager.get_state()
        
        if current_state == GameState.TITLE:
            self.ui_manager.draw_title_screen(self.screen)
        elif current_state == GameState.PLAYING:
            self._draw_game()
        elif current_state == GameState.PAUSED:
            self._draw_game()
            self.ui_manager.draw_pause_menu(self.screen)
        elif current_state == GameState.GAME_OVER:
            self.ui_manager.draw_game_over(self.screen, self.survival_time, self.total_kills)
        elif current_state == GameState.VICTORY:
            stats = self.state_manager.state_data
            self.ui_manager.draw_victory(self.screen, stats)
            
    def _draw_game(self):
        """绘制游戏世界"""
        region = self.region_manager.get_current_region()
        
        # 背景
        self.screen.fill(region['bg_color'])
        
        # 绘制地面装饰
        self._draw_ground_decorations()
        
        # 绘制障碍物
        for obstacle in self.obstacles:
            screen_rect = obstacle.move(-self.camera_x, -self.camera_y)
            pygame.draw.rect(self.screen, region['obstacle_color'], screen_rect)
            pygame.draw.rect(self.screen, COLORS['dark_gray'], screen_rect, 2)
            
        # 绘制魔法精华
        for essence in self.essences:
            essence.draw(self.screen, self.camera_x, self.camera_y)
            
        # 绘制水晶
        self.crystal.draw(self.screen, self.camera_x, self.camera_y)
        
        # 绘制法术
        for spell in self.spells:
            spell.draw(self.screen, self.camera_x, self.camera_y)
            
        # 绘制敌人
        for enemy in self.enemies:
            enemy.draw(self.screen, self.camera_x, self.camera_y)
            
        # 绘制法师
        self.mage.draw(self.screen, self.camera_x, self.camera_y)
        
        # 绘制粒子
        self.particle_system.draw(self.screen, self.camera_x, self.camera_y)
        
        # 绘制天气
        self.weather_system.draw(self.screen, self.camera_x, self.camera_y)
        
        # 绘制UI
        self.ui_manager.draw_hud(self.screen, self.mage, self.crystal, 
                                self.region_manager, self.wave_manager)
        
    def _draw_ground_decorations(self):
        """绘制地面装饰"""
        # 可以在这里添加草地、石头等装饰
        pass


def main():
    """主函数"""
    pygame.init()
    screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
    pygame.display.set_caption("永恒守护者 - Eternal Guardian")
    
    game = GameScene(screen)
    game.run()
    
    pygame.quit()


if __name__ == "__main__":
    main()
