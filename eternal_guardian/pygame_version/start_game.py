"""
永恒守护者 - 游戏启动器
Pygame版本主入口（本地目录启动）
"""
import sys
import os

# 确保当前目录在Python路径中
sys.path.insert(0, os.path.dirname(__file__))

from main import main

if __name__ == "__main__":
    main()
