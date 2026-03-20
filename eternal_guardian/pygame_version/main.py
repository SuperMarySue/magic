"""
永恒守护者 - Pygame版本主入口
"""
import pygame
import sys
from scenes.game_scene import GameScene
from config import SCREEN_WIDTH, SCREEN_HEIGHT, TITLE, FPS


def main():
    """主函数"""
    # 初始化Pygame
    pygame.init()
    pygame.mixer.init()
    
    # 创建窗口
    screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
    pygame.display.set_caption(TITLE)
    
    # 创建时钟
    clock = pygame.time.Clock()
    
    try:
        # 创建游戏场景
        game = GameScene(screen)
        game.run()
    except Exception as e:
        print(f"游戏发生错误: {e}")
        import traceback
        traceback.print_exc()
    finally:
        # 清理
        pygame.mixer.quit()
        pygame.quit()
        sys.exit()


if __name__ == "__main__":
    main()
