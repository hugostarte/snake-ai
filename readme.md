## Snake AI - Apprentissage par renforcement via Q-Learning

![Architecture](./assets/configuration.png)
![Architecture](./assets/Entrainement.png)
![Architecture](./assets/Partie1.png)

## Installation

Lancer le projet via docker compose   

```bash
docker compose up --build
```


## Projet en Prod 
Le projet à été deployé sur un serveur VPS pour permettre à n'importe qui de l'utiliser. 
Accessible à cet URL https://snake.french-robotics.com/. 

Le deploiement à été automatisé avec une pipeline CICD et se fait automatiquement sur le serveur VPS avec gitlab et ArgoCD. Ainsi à chaque nouveau push sur master, une image est crée et Argo CD se charge de détecter et de deployer cette nouvelle image.  
Un runner à été créé sur le serveur VPS afin de permetre d'executer ce pipeline.   
Le projet que vous voyez donc ici est une version simplifiée du projet global mis en prod (Dispo sur demande si besoin)
Les consignes pour ce projet se trouvent dans Projet 1.html

![Architecture](./assets/pipeline.png)

![Architecture](./assets/argocd.png)

Une interface de monitoring à également été faite avec grafana à fin de suivre les performances du serveur et l'impact de l'execution du script d'entrainement.

![Architecture](./assets/grafana.png)


## Utilisation

### 1. **Onglet Configuration**
Configure les paramètres d'entraînement:
- **Episodes**: Nombre de parties à jouer (1000 recommandé)
- **Max steps**: Nombre maximum de pas par épisode (200)
- **α (alpha)**: Taux d'apprentissage (0.1)
- **γ (gamma)**: Facteur de remise (0.99)
- **ε (epsilon)**: Taux d'exploration initial (1.0)
- **Grid size**: Taille de la grille (10×10)

### 2. **Onglet Entraînement**
Affiche l'entraînement en temps réel:
- 🎬 Canvas du jeu (serpent, pomme, corps)
- 📊 Barre de progression
- 📈 Statistiques en direct (récompense, pommes, epsilon)
- ⏸️ Boutons pause/reprendre

### 3. **Onglet Résultats**
Visualise l'apprentissage avec 5 graphiques:
1. **Récompenses**: Score cumulé par épisode
2. **Pommes mangées**: Nombre de pommes par partie
3. **Epsilon**: Taux d'exploration (décroissance)
4. **Longueur**: Nombre de pas par épisode
5. **Taux de pommes**: Pommes par 100 pas



## Structure du Projet

```
Projet1/
├── Dockerfile              # Configuration Docker
├── docker-compose.yml      # Orchestration services
├── requirements.txt        # Dépendances Python
├── readme.md              # Cette documentation
│
├── backend/
│   ├── app.py             # Serveur Flask + WebSocket
│   ├── trainer.py         # Orchestration apprentissage
│   ├── snake_env.py       # Environnement du jeu
│   ├── q_agent.py         # Agent Q-Learning
│   └── models/
│       └── q_table.npy    # Modèle sauvegardé
│
├── frontend/
│   ├── index.html         # Interface web (2200 lignes)
│   ├── css/style.css      # Styles responsive
│   └── js/                # Scripts JavaScript
│
└── assets/
    └── architecture.png   # Schéma d'architecture
```



## Technologies

**Backend:**
- Python 3.11
- Flask 3.0.0
- Flask-SocketIO 5.5.1
- NumPy 1.20.0

**Frontend:**
- HTML5 / CSS3 / JavaScript
- Chart.js 3.9.1
- Socket.IO 4.5.4

**Déploiement:**
- Docker
- Docker Compose

---

## Les Regles 

### 1. Objectifs

Implémenter une version simplifiée du jeu **Snake** dans laquelle un **agent apprend à jouer tout seul** grâce au **Q-Learning** :
- Se déplacer sur une grille
- Manger des pommes
- Éviter de mourir (mur ou son propre corps)
- Maximiser sa récompense cumulée sur un épisode

L'objectif pédagogique est de réutiliser les concepts vus en TP (agent, environnement, états, actions, récompenses, épisodes, Q-Learning) dans un jeu plus ouvert, et de réfléchir à la **modélisation** du problème.

### 2. Description du Jeu Snake

- Le jeu se déroule sur une grille (10 × 10)
- Le serpent est une suite de cases contiguës :
  - La première case est la **tête**
  - Le reste forme le **corps** qui suit la tête
- À chaque tour :
  - L'agent choisit une action (haut, bas, gauche, droite)
  - La tête avance d'une case dans cette direction
  - Le corps suit la trajectoire de la tête
- Une **pomme** est placée sur une case libre :
  - Si la tête du serpent arrive sur la pomme :
    - Le serpent **grandit** (sa longueur augmente)
    - Une nouvelle pomme apparaît sur une autre case libre
- Un épisode se termine si :
  - Le serpent sort de la grille (collision mur)
  - Le serpent entre en collision avec son propre corps
  - Un nombre maximal de pas est atteint (200 par défaut)

### 3. Modélisation RL

#### 3.1 États

Représentation d'état permettant à l'agent de prendre des décisions intelligentes :
- Position relative de la pomme par rapport à la tête (dx, dy)
- Direction actuelle du serpent
- Présence de danger immédiat devant / à gauche / à droite (mur ou corps)

L'état doit être représenté sous une forme simple (tuple, chaîne, etc.) pour pouvoir indexer une table Q : `Q[state, action]`.

**État implémenté:** `(dx, dy, direction, obstacle_ahead, obstacle_left, obstacle_right)`

#### 3.2 Actions

Les actions possibles de l'agent sont :
- `0`: Haut ↑
- `1`: Bas ↓
- `2`: Gauche ←
- `3`: Droite →

Gestion des cas impossibles : interdiction du demi-tour immédiat dans son propre corps.

#### 3.3 Récompenses

Schéma de récompenses :
- **+10** : le serpent mange une pomme
- **−10** : le serpent meurt (mur ou corps) → fin d'épisode
- **−0.1** : à chaque pas (pour encourager les trajectoires rapides)

### 4. Couche Web

#### 4.1 Onglet Configuration

Permettre de saisir les **paramètres d'entraînement** :
- Nombre d'épisodes
- Nombre de pas maximum par épisode
- Valeurs de alpha (α), gamma (γ), epsilon (ε)
- Taille de la grille

Bouton « **Lancer l'entraînement** » qui exécute l'apprentissage avec ces paramètres.

#### 4.2 Onglet Entraînement

Afficher en temps réel :
- Visualisation du jeu (serpent, pomme, corps)
- Barre de progression
- Statistiques en direct (récompense, pommes, epsilon)
- Boutons pause/reprendre

#### 4.3 Onglet Résultats

Afficher :
- **Courbe de récompense** moyenne par épisode (obligatoire)
- **Courbe du nombre de pommes** mangées par épisode (recommandé)
- Les paramètres utilisés pour l'entraînement
- **Bouton « Rejouer une partie »** qui lance une partie de démonstration avec la politique apprise

**Implémentation:** 5 graphiques interactifs avec lissage dynamique et popups.
