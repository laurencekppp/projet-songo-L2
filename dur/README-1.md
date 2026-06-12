# 🎲 Songo — Jeu Ewondo

## Installation

```bash
cd songo-projet
npm install
npm start
```

Puis ouvre http://localhost:3000

## Modes de jeu

### Solo (IA Minimax)
- 4 niveaux : Facile (depth 1) → Expert (depth 4)
- L'IA évalue score + contrôle des graines
- Algorithme Minimax avec élagage alpha-bêta

### Multijoueur Ajax
1. Joueur 1 crée une partie → reçoit un code (ex: A1B2C3D4)
2. Joueur 2 entre le code pour rejoindre
3. Polling toutes les 1,5 secondes pour synchroniser l'état

## Routes API

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | /api/parties | Créer une partie |
| POST | /api/parties/:id/rejoindre | Rejoindre |
| GET  | /api/parties/:id?playerId=... | État courant |
| POST | /api/parties/:id/coup | Jouer un coup |

## Structure
```
songo-projet/
├── server.js          # Serveur Express + moteur de jeu
├── package.json
└── public/
    ├── index.html     # Interface (solo + multi)
    └── songo.js       # Moteur partagé + IA Minimax
```
