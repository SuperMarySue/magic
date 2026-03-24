"""
UI系统 - 游戏界面元素
"""
import pygame
import math
from config import UI, COLORS, CONTROLS


class UIManager:
    """UI管理器"""
    def __init__(self, screen_width, screen_height):
        self.screen_width = screen_width
        self.screen_height = screen_height
        self.fonts = {}
        self._init_fonts()
        
    def _init_fonts(self):
        """初始化字体"""
        try:
            self.fonts['small'] = pygame.font.SysFont(None, UI['font_size_small'])
            self.fonts['normal'] = pygame.font.SysFont(None, UI['font_size_normal'])
            self.fonts['large'] = pygame.font.SysFont(None, UI['font_size_large'])
            self.fonts['title'] = pygame.font.SysFont(None, UI['font_size_title'])
        except:
            # 如果系统字体失败，使用默认字体
            self.fonts['small'] = pygame.font.Font(None, UI['font_size_small'])
            self.fonts['normal'] = pygame.font.Font(None, UI['font_size_normal'])
            self.fonts['large'] = pygame.font.Font(None, UI['font_size_large'])
            self.fonts['title'] = pygame.font.Font(None, UI['font_size_title'])
            
    def draw_hud(self, surface, mage, crystal, region_manager, wave_manager):
        """绘制游戏HUD"""
        # 顶部 - 核心水晶生命值
        self._draw_crystal_health(surface, crystal)
        
        # 顶部右侧 - 魔法精华
        self._draw_essence_count(surface, mage.essence)
        
        # 左侧 - 法师状态
        self._draw_mage_status(surface, mage)
        
        # 底部 - 法术快捷栏
        self._draw_spell_bar(surface, mage)
        
        # 右侧 - 区域进度
        self._draw_region_progress(surface, region_manager)
        
        # 波次信息
        self._draw_wave_info(surface, wave_manager)
        
    def _draw_crystal_health(self, surface, crystal):
        """绘制核心水晶生命值"""
        x = (self.screen_width - UI['crystal_bar_width']) // 2
        y = 10
        
        # 宝石图标
        gem_points = []
        for i in range(6):
            angle = math.radians(i * 60)
            px = x - 25 + math.cos(angle) * 10
            py = y + UI['crystal_bar_height'] // 2 + math.sin(angle) * 10
            gem_points.append((px, py))
        pygame.draw.polygon(surface, COLORS['crystal'], gem_points)
        pygame.draw.polygon(surface, COLORS['white'], gem_points, 2)
        
        # 生命值条
        crystal.draw_health_bar(surface, x, y, UI['crystal_bar_width'], UI['crystal_bar_height'])
        
    def _draw_essence_count(self, surface, essence):
        """绘制魔法精华数量"""
        x = self.screen_width - 150
        y = 10
        
        # 图标
        pygame.draw.circle(surface, COLORS['crystal'], (x, y + 12), 10)
        pygame.draw.circle(surface, COLORS['white'], (x, y + 12), 10, 2)
        
        # 文字
        text = self.fonts['normal'].render(str(essence), True, COLORS['white'])
        surface.blit(text, (x + 20, y + 5))
        
    def _draw_mage_status(self, surface, mage):
        """绘制法师状态"""
        x = 20
        y = 20
        
        # 生命值条（心形）
        self._draw_health_bar(surface, x, y, mage.health, mage.max_health)
        y += UI['health_bar_height'] + 10
        
        # 法力值条
        self._draw_mana_bar(surface, x, y, mage.mana, mage.max_mana)
        y += UI['mana_bar_height'] + 15
        
        # 当前元素碎片
        self._draw_current_element(surface, x, y, mage.current_spell)
        
    def _draw_health_bar(self, surface, x, y, health, max_health):
        """绘制生命值条"""
        # 心形图标
        heart_color = COLORS['red']
        pygame.draw.circle(surface, heart_color, (x + 8, y + 6), 6)
        pygame.draw.circle(surface, heart_color, (x + 16, y + 6), 6)
        heart_points = [(x + 4, y + 10), (x + 12, y + 18), (x + 20, y + 10)]
        pygame.draw.polygon(surface, heart_color, heart_points)
        
        # 血条
        bar_x = x + 30
        health_pct = max(0, health / max_health)
        
        pygame.draw.rect(surface, COLORS['dark_gray'], 
                        (bar_x, y, UI['health_bar_width'], UI['health_bar_height']))
        
        if health_pct > 0.6:
            color = COLORS['green']
        elif health_pct > 0.3:
            color = COLORS['yellow']
        else:
            color = COLORS['red']
            
        pygame.draw.rect(surface, color,
                        (bar_x, y, int(UI['health_bar_width'] * health_pct), UI['health_bar_height']))
        pygame.draw.rect(surface, COLORS['white'],
                        (bar_x, y, UI['health_bar_width'], UI['health_bar_height']), 2)
        
        # 数值
        text = self.fonts['small'].render(f"{int(health)}/{int(max_health)}", True, COLORS['white'])
        surface.blit(text, (bar_x + 5, y + 2))
        
    def _draw_mana_bar(self, surface, x, y, mana, max_mana):
        """绘制法力值条"""
        # 水滴图标
        drop_color = COLORS['blue']
        pygame.draw.ellipse(surface, drop_color, (x + 4, y, 16, 20))
        pygame.draw.polygon(surface, drop_color, [(x + 12, y - 5), (x + 4, y + 5), (x + 20, y + 5)])
        
        # 法力条
        bar_x = x + 30
        mana_pct = max(0, mana / max_mana)
        
        pygame.draw.rect(surface, COLORS['dark_gray'],
                        (bar_x, y + 2, UI['mana_bar_width'], UI['mana_bar_height']))
        pygame.draw.rect(surface, COLORS['blue'],
                        (bar_x, y + 2, int(UI['mana_bar_width'] * mana_pct), UI['mana_bar_height']))
        pygame.draw.rect(surface, COLORS['white'],
                        (bar_x, y + 2, UI['mana_bar_width'], UI['mana_bar_height']), 2)
        
        # 数值
        text = self.fonts['small'].render(f"{int(mana)}/{int(max_mana)}", True, COLORS['white'])
        surface.blit(text, (bar_x + 5, y + 2))
        
    def _draw_current_element(self, surface, x, y, current_spell):
        """绘制当前元素"""
        element_colors = {
            'fireball': COLORS['fire'],
            'ice_spike': COLORS['ice'],
            'arcane_missile': COLORS['arcane'],
        }
        
        color = element_colors.get(current_spell, COLORS['white'])
        
        # 元素图标背景
        pygame.draw.circle(surface, COLORS['dark_gray'], (x + 20, y + 20), 20)
        pygame.draw.circle(surface, color, (x + 20, y + 20), 18)
        pygame.draw.circle(surface, COLORS['white'], (x + 20, y + 20), 20, 2)
        
        # 元素符号
        text = self.fonts['small'].render(current_spell[0].upper(), True, COLORS['white'])
        text_rect = text.get_rect(center=(x + 20, y + 20))
        surface.blit(text, text_rect)
        
    def _draw_spell_bar(self, surface, mage):
        """绘制法术快捷栏"""
        bar_y = self.screen_height - 80
        center_x = self.screen_width // 2
        
        # 主法术（左键）
        self._draw_spell_icon(surface, center_x - 50, bar_y, 
                             mage.current_spell, "LMB", mage)
        
        # 护盾（右键）
        shield_active = mage.shield_active
        self._draw_spell_icon(surface, center_x + 50, bar_y,
                             'shield', "RMB", mage, active=shield_active)
        
        # 闪现
        dash_ready = mage.dash_cooldown <= 0
        self._draw_spell_icon(surface, center_x, bar_y,
                             'dash', "SHIFT", mage, ready=dash_ready)
        
    def _draw_spell_icon(self, surface, x, y, spell_type, key, mage, active=False, ready=True):
        """绘制法术图标"""
        size = 40
        
        # 背景
        if active:
            color = COLORS['green']
        elif ready:
            color = COLORS['dark_gray']
        else:
            color = (50, 50, 50)
            
        pygame.draw.circle(surface, color, (x, y), size // 2)
        
        # 法术颜色
        spell_colors = {
            'fireball': COLORS['fire'],
            'ice_spike': COLORS['ice'],
            'arcane_missile': COLORS['arcane'],
            'shield': COLORS['shield'],
            'dash': COLORS['cyan'],
        }
        
        if spell_type in spell_colors:
            inner_color = spell_colors[spell_type]
            pygame.draw.circle(surface, inner_color, (x, y), size // 2 - 4)
            
        # 边框
        border_color = COLORS['white'] if ready else COLORS['gray']
        pygame.draw.circle(surface, border_color, (x, y), size // 2, 3)
        
        # 冷却指示
        from config import SPELLS
        if spell_type in mage.spell_cooldowns and mage.spell_cooldowns[spell_type] > 0:
            cooldown_pct = mage.spell_cooldowns[spell_type] / SPELLS[spell_type]['cooldown']
            self._draw_cooldown_overlay(surface, x, y, size // 2, cooldown_pct)
        elif spell_type == 'dash' and mage.dash_cooldown > 0:
            cooldown_pct = mage.dash_cooldown / mage.dash_cooldown_max
            self._draw_cooldown_overlay(surface, x, y, size // 2, cooldown_pct)
            
        # 快捷键
        text = self.fonts['small'].render(key, True, COLORS['white'])
        text_rect = text.get_rect(center=(x, y + size // 2 + 12))
        surface.blit(text, text_rect)
        
    def _draw_cooldown_overlay(self, surface, x, y, radius, pct):
        """绘制冷却遮罩"""
        if pct <= 0:
            return
            
        # 绘制扇形遮罩
        points = [(x, y)]
        start_angle = -90  # 从顶部开始
        end_angle = start_angle + 360 * pct
        
        for angle in range(int(start_angle), int(end_angle), 5):
            rad = math.radians(angle)
            px = x + math.cos(rad) * radius
            py = y + math.sin(rad) * radius
            points.append((px, py))
            
        if len(points) > 2:
            overlay_surface = pygame.Surface((radius * 2, radius * 2), pygame.SRCALPHA)
            pygame.draw.polygon(overlay_surface, (0, 0, 0, 180), 
                              [(p[0] - x + radius, p[1] - y + radius) for p in points])
            surface.blit(overlay_surface, (x - radius, y - radius))
            
    def _draw_region_progress(self, surface, region_manager):
        """绘制区域进度"""
        x = self.screen_width - 200
        y = 60
        
        # 区域名称
        region_name = region_manager.get_region_name()
        text = self.fonts['normal'].render(region_name, True, COLORS['white'])
        surface.blit(text, (x, y))
        
        # 进度条
        y += 30
        progress = region_manager.get_region_progress()
        bar_width = 180
        bar_height = 15
        
        pygame.draw.rect(surface, COLORS['dark_gray'], (x, y, bar_width, bar_height))
        pygame.draw.rect(surface, COLORS['green'], (x, y, int(bar_width * progress), bar_height))
        pygame.draw.rect(surface, COLORS['white'], (x, y, bar_width, bar_height), 2)
        
        # 进度文字
        progress_text = self.fonts['small'].render(f"{int(progress * 100)}%", True, COLORS['white'])
        surface.blit(progress_text, (x + bar_width // 2 - 15, y + 1))
        
    def _draw_wave_info(self, surface, wave_manager):
        """绘制波次信息"""
        if not wave_manager.active:
            return
            
        x = self.screen_width - 200
        y = 120
        
        wave_info = wave_manager.get_wave_info()
        
        # 波次
        text = self.fonts['normal'].render(f"波次: {wave_info['wave']}", True, COLORS['white'])
        surface.blit(text, (x, y))
        
        # 敌人数量
        y += 25
        text = self.fonts['small'].render(
            f"敌人: {wave_info['spawned']}/{wave_info['total']}", True, COLORS['white'])
        surface.blit(text, (x, y))
        
        # 下一波倒计时
        if wave_info['spawned'] >= wave_info['total']:
            y += 20
            text = self.fonts['small'].render(
                f"下一波: {wave_info['next_wave']:.1f}s", True, COLORS['yellow'])
            surface.blit(text, (x, y))
            
    def draw_title_screen(self, surface):
        """绘制标题屏幕"""
        # 背景
        surface.fill(COLORS['black'])
        
        # 标题
        title = self.fonts['title'].render("永恒守护者", True, COLORS['crystal'])
        title_rect = title.get_rect(center=(self.screen_width // 2, self.screen_height // 3))
        surface.blit(title, title_rect)
        
        subtitle = self.fonts['large'].render("Eternal Guardian", True, COLORS['white'])
        subtitle_rect = subtitle.get_rect(center=(self.screen_width // 2, self.screen_height // 3 + 60))
        surface.blit(subtitle, subtitle_rect)
        
        # 选项
        options = [
            ("开始游戏", COLORS['white']),
            ("选择难度", COLORS['gray']),
            ("设置", COLORS['gray']),
            ("退出", COLORS['gray']),
        ]
        
        y = self.screen_height // 2
        for option, color in options:
            text = self.fonts['normal'].render(option, True, color)
            text_rect = text.get_rect(center=(self.screen_width // 2, y))
            surface.blit(text, text_rect)
            y += 50
            
    def draw_pause_menu(self, surface):
        """绘制暂停菜单"""
        # 半透明背景
        overlay = pygame.Surface((self.screen_width, self.screen_height), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 180))
        surface.blit(overlay, (0, 0))
        
        # 标题
        title = self.fonts['large'].render("游戏暂停", True, COLORS['white'])
        title_rect = title.get_rect(center=(self.screen_width // 2, self.screen_height // 3))
        surface.blit(title, title_rect)
        
        # 选项
        options = [
            "继续游戏 (ESC)",
            "返回标题",
            "设置",
        ]
        
        y = self.screen_height // 2
        for option in options:
            text = self.fonts['normal'].render(option, True, COLORS['white'])
            text_rect = text.get_rect(center=(self.screen_width // 2, y))
            surface.blit(text, text_rect)
            y += 50
            
    def draw_game_over(self, surface, survival_time, kills):
        """绘制游戏结束画面"""
        surface.fill(COLORS['black'])
        
        # 标题
        title = self.fonts['title'].render("游戏结束", True, COLORS['red'])
        title_rect = title.get_rect(center=(self.screen_width // 2, self.screen_height // 3))
        surface.blit(title, title_rect)
        
        # 统计
        y = self.screen_height // 2
        stats = [
            f"生存时间: {int(survival_time)}秒",
            f"击败敌人: {kills}",
        ]
        
        for stat in stats:
            text = self.fonts['normal'].render(stat, True, COLORS['white'])
            text_rect = text.get_rect(center=(self.screen_width // 2, y))
            surface.blit(text, text_rect)
            y += 40
            
        # 重试按钮
        y += 30
        retry = self.fonts['normal'].render("按 R 重试", True, COLORS['yellow'])
        retry_rect = retry.get_rect(center=(self.screen_width // 2, y))
        surface.blit(retry, retry_rect)
        
    def draw_victory(self, surface, stats):
        """绘制胜利画面"""
        surface.fill(COLORS['black'])
        
        # 标题
        title = self.fonts['title'].render("胜利！", True, COLORS['gold'])
        title_rect = title.get_rect(center=(self.screen_width // 2, self.screen_height // 4))
        surface.blit(title, title_rect)
        
        # 称号
        subtitle = self.fonts['large'].render("传奇守护者", True, COLORS['crystal'])
        subtitle_rect = subtitle.get_rect(center=(self.screen_width // 2, self.screen_height // 4 + 60))
        surface.blit(subtitle, subtitle_rect)
        
        # 评分
        y = self.screen_height // 2
        for key, value in stats.items():
            text = self.fonts['normal'].render(f"{key}: {value}", True, COLORS['white'])
            text_rect = text.get_rect(center=(self.screen_width // 2, y))
            surface.blit(text, text_rect)
            y += 40
            
        # 继续按钮
        y += 30
        continue_text = self.fonts['normal'].render("按任意键继续", True, COLORS['yellow'])
        continue_rect = continue_text.get_rect(center=(self.screen_width // 2, y))
        surface.blit(continue_text, continue_rect)
