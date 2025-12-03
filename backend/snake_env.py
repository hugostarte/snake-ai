import numpy as np
import random


class SnakeEnv:
    def __init__(self, grid_size=10):
        self.grid_size = grid_size
        
        self.reset()
    
    def reset(self):
        self.snake = [(self.grid_size // 2, self.grid_size // 2)]
        self.direction = (0, 1)
        self.apple = self._spawn_apple()
        self.steps = 0
        return self._get_state()
    
    def _spawn_apple(self):
        while True:
            pos = (random.randint(0, self.grid_size - 1), 
                   random.randint(0, self.grid_size - 1))
            if pos not in self.snake:
                return pos
    
    def _get_state(self):
        head = self.snake[0]
        apple = self.apple
        
        dx = apple[1] - head[1]
        dy = apple[0] - head[0]
        
        dx = 1 if dx > 0 else (-1 if dx < 0 else 0)
        dy = 1 if dy > 0 else (-1 if dy < 0 else 0)
        
        direction_map = {
            (0, 1): 0,
            (0, -1): 1,
            (1, 0): 2,
            (-1, 0): 3
        }
        current_dir = direction_map.get(self.direction, 0)
        
        obstacle_ahead = 1 if self._is_obstacle(self.direction) else 0
        obstacle_left = 1 if self._is_obstacle(self._rotate_left(self.direction)) else 0
        obstacle_right = 1 if self._is_obstacle(self._rotate_right(self.direction)) else 0
        
        state = (dx, dy, current_dir, obstacle_ahead, obstacle_left, obstacle_right)
        return state
    
    def _rotate_left(self, direction):
        rotate_map = {
            (0, 1): (-1, 0),
            (0, -1): (1, 0),
            (1, 0): (0, 1),
            (-1, 0): (0, -1)
        }
        return rotate_map.get(direction, direction)
    
    def _rotate_right(self, direction):
        rotate_map = {
            (0, 1): (1, 0),
            (0, -1): (-1, 0),
            (1, 0): (0, -1),
            (-1, 0): (0, 1)
        }
        return rotate_map.get(direction, direction)
    
    def _is_obstacle(self, direction):
        head_y, head_x = self.snake[0]
        next_pos = (head_y + direction[0], head_x + direction[1])
        
        if (next_pos[0] < 0 or next_pos[0] >= self.grid_size or
            next_pos[1] < 0 or next_pos[1] >= self.grid_size):
            return True
        
        if next_pos in self.snake:
            return True
        
        return False
    
    def step(self, action):
        action_map = {0: (0, -1), 1: (0, 1), 2: (-1, 0), 3: (1, 0)}
        
        if action in action_map:
            new_dir = action_map[action]
            if (new_dir[0] * -1, new_dir[1] * -1) != self.direction:
                self.direction = new_dir
        
        head_y, head_x = self.snake[0]
        new_head = (head_y + self.direction[0], head_x + self.direction[1])
        
        if (new_head[0] < 0 or new_head[0] >= self.grid_size or
            new_head[1] < 0 or new_head[1] >= self.grid_size):
            return self._get_state(), -10, True
        
        if new_head in self.snake:
            return self._get_state(), -10, True
        
        self.snake.insert(0, new_head)
        
        reward = -0.1
        if new_head == self.apple:
            reward = 10
            self.apple = self._spawn_apple()
        else:
            self.snake.pop()
        
        self.steps += 1
        return self._get_state(), reward, False
    
    def get_grid_state(self):
        grid = [['.' for _ in range(self.grid_size)] for _ in range(self.grid_size)]
        
        for i, (y, x) in enumerate(self.snake):
            if i == 0:
                grid[y][x] = 'S'
            else:
                grid[y][x] = 's'
        
        grid[self.apple[0]][self.apple[1]] = 'A'
        
        return grid
