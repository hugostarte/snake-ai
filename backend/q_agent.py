import numpy as np
import random
from collections import defaultdict


class QAgent:
    def __init__(self, alpha=0.1, gamma=0.99, epsilon=1.0):
        self.alpha = alpha
        self.gamma = gamma
        self.epsilon = epsilon
        self.q_table = defaultdict(lambda: np.zeros(4))
    
    def choose_action(self, state, training=True):
        if training and random.random() < self.epsilon:
            return random.randint(0, 3)
        else:
            return np.argmax(self.q_table[state])
    
    def learn(self, state, action, reward, next_state, done):
        current_q = self.q_table[state][action]
        
        if done:
            target_q = reward
        else:
            max_next_q = np.max(self.q_table[next_state])
            target_q = reward + self.gamma * max_next_q
        
        self.q_table[state][action] += self.alpha * (target_q - current_q)
    
    def decay_epsilon(self, episode, total_episodes):
        self.epsilon = max(0.01, 1.0 * (1.0 - episode / total_episodes))
    
    def save(self, filepath):
        np.save(filepath, dict(self.q_table))
    
    def load(self, filepath):
        loaded_dict = np.load(filepath, allow_pickle=True).item()
        self.q_table = defaultdict(lambda: np.zeros(4), loaded_dict)
