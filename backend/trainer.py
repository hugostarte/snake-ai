import json
import os
from snake_env import SnakeEnv
from q_agent import QAgent


class Trainer:
    def __init__(self):
        self.training_data = None
        self.agent = None
        self.env = None
        self.models_dir = os.path.join(os.path.dirname(__file__), 'models')
    
    def train(self, params):
        episodes = params.get('episodes', 100)
        max_steps = params.get('max_steps', 200)
        alpha = params.get('alpha', 0.1)
        gamma = params.get('gamma', 0.99)
        epsilon = params.get('epsilon', 1.0)
        grid_size = params.get('grid_size', 10)
        
        self.agent = QAgent(alpha=alpha, gamma=gamma, epsilon=epsilon)
        self.env = SnakeEnv(grid_size=grid_size)
        
        episode_rewards = []
        episode_apples = []
        episode_lengths = []
        episode_epsilons = []
        episode_frames = []
        
        for episode in range(episodes):
            state = self.env.reset()
            episode_reward = 0
            apples_eaten = 0
            frames = []
            episode_steps = 0
            
            for step in range(max_steps):
                action = self.agent.choose_action(state)
                next_state, reward, done = self.env.step(action)
                self.agent.learn(state, action, reward, next_state, done)
                
                episode_reward += reward
                episode_steps = step + 1
                if reward == 10:
                    apples_eaten += 1
                
                if (step + 1) % params.get('vis_step', 1) == 0:
                    frame = {
                        'grid': self.env.get_grid_state(),
                        'snake': [[int(y), int(x)] for y, x in self.env.snake],
                        'apple': [int(self.env.apple[0]), int(self.env.apple[1])],
                        'step': step + 1,
                        'score': float(episode_reward),
                        'apples': apples_eaten
                    }
                    frames.append(frame)
                
                state = next_state
                if done:
                    break
            
            self.agent.decay_epsilon(episode, episodes)
            
            episode_rewards.append(float(episode_reward))
            episode_apples.append(apples_eaten)
            episode_lengths.append(episode_steps)
            episode_epsilons.append(float(self.agent.epsilon))
            if frames:
                episode_frames.append({'episode': episode, 'frames': frames})
            
            progress = {
                'episode': episode + 1,
                'total': episodes,
                'reward': float(episode_reward),
                'apples': apples_eaten,
                'epsilon': float(self.agent.epsilon)
            }
            
            yield progress, frames
        
        self.training_data = {
            'rewards': episode_rewards,
            'apples': episode_apples,
            'lengths': episode_lengths,
            'epsilons': episode_epsilons,
            'episodes': episodes,
            'params': params
        }
        
        if not os.path.exists(self.models_dir):
            os.makedirs(self.models_dir)
        
        self.agent.save(os.path.join(self.models_dir, 'q_table.npy'))
    
    def replay(self, episodes=1, grid_size=10):
        if self.agent is None:
            self.agent = QAgent()
            model_path = os.path.join(self.models_dir, 'q_table.npy')
            if os.path.exists(model_path):
                self.agent.load(model_path)
        
        self.env = SnakeEnv(grid_size=grid_size)
        
        replay_data = []
        
        for episode in range(episodes):
            state = self.env.reset()
            frames = []
            episode_reward = 0
            apples_eaten = 0
            
            for step in range(500):
                action = self.agent.choose_action(state, training=False)
                next_state, reward, done = self.env.step(action)
                
                episode_reward += reward
                if reward == 10:
                    apples_eaten += 1
                
                frame = {
                    'grid': self.env.get_grid_state(),
                    'snake': [[int(y), int(x)] for y, x in self.env.snake],
                    'apple': [int(self.env.apple[0]), int(self.env.apple[1])],
                    'step': step + 1,
                    'score': float(episode_reward),
                    'apples': apples_eaten,
                    'action': int(action)
                }
                frames.append(frame)
                
                state = next_state
                if done:
                    break
            
            replay_data.append({
                'episode': episode,
                'frames': frames,
                'final_reward': float(episode_reward),
                'apples_eaten': apples_eaten
            })
        
        return replay_data
