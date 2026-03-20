from enum import Enum, auto
from typing import Optional, Callable, Dict, Any

class GameState(Enum):
    TITLE_MENU = auto()
    PLAYING = auto()
    PAUSED = auto()
    GAME_OVER = auto()
    VICTORY = auto()
    AREA_TRANSITION = auto()

class PlayerState(Enum):
    IDLE = auto()
    MOVING = auto()
    BLINKING = auto()
    CASTING = auto()
    SHIELDING = auto()
    HIT = auto()
    DEAD = auto()

class EnemyState(Enum):
    WANDER = auto()
    CHASE = auto()
    ATTACK = auto()
    FLEE = auto()
    DEAD = auto()

class StateMachine:
    def __init__(self, initial_state):
        self.current_state = initial_state
        self.previous_state = None
        self.state_time = 0.0
        self.transitions: Dict[tuple, Callable] = {}
        
    def add_transition(self, from_state, to_state: Any, condition: Callable = None):
        self.transitions[(from_state, to_state)] = condition if condition else lambda: True
        
    def can_transition_to(self, target_state) -> bool:
        key = (self.current_state, target_state)
        if key in self.transitions:
            return self.transitions[key]()
        return True
    
    def change_state(self, new_state) -> bool:
        if self.can_transition_to(new_state):
            self.previous_state = self.current_state
            self.current_state = new_state
            self.state_time = 0.0
            return True
        return False
    
    def update(self, dt: float):
        self.state_time += dt
        
    def is_state(self, state) -> bool:
        return self.current_state == state
    
    def get_state_time(self) -> float:
        return self.state_time

class GameStateManager:
    def __init__(self):
        self.state_machine = StateMachine(GameState.TITLE_MENU)
        self._setup_transitions()
        
    def _setup_transitions(self):
        self.state_machine.add_transition(GameState.TITLE_MENU, GameState.PLAYING)
        self.state_machine.add_transition(GameState.PLAYING, GameState.PAUSED)
        self.state_machine.add_transition(GameState.PLAYING, GameState.GAME_OVER)
        self.state_machine.add_transition(GameState.PLAYING, GameState.VICTORY)
        self.state_machine.add_transition(GameState.PLAYING, GameState.AREA_TRANSITION)
        self.state_machine.add_transition(GameState.PAUSED, GameState.PLAYING)
        self.state_machine.add_transition(GameState.PAUSED, GameState.TITLE_MENU)
        self.state_machine.add_transition(GameState.AREA_TRANSITION, GameState.PLAYING)
        self.state_machine.add_transition(GameState.GAME_OVER, GameState.PLAYING)
        self.state_machine.add_transition(GameState.GAME_OVER, GameState.TITLE_MENU)
        self.state_machine.add_transition(GameState.VICTORY, GameState.TITLE_MENU)
        
    def update(self, dt: float):
        self.state_machine.update(dt)
        
    def get_state(self) -> GameState:
        return self.state_machine.current_state
    
    def change_state(self, new_state: GameState) -> bool:
        return self.state_machine.change_state(new_state)
