# Questions pour un champion — multijoueur

Serveur Node.js + WebSocket. Les joueurs ouvrent l'adresse publique du serveur
(plus besoin de compte Claude), créent une salle (code à 4 lettres) et jouent ensemble.

## Lancer sur ton ordinateur
    npm install
    npm start        # http://localhost:3000

## Mettre en ligne (exemple : Render, gratuit)
1. Crée un compte sur github.com, un dépôt, et envoie-y ces fichiers.
2. Sur render.com : New + > Web Service > choisis le dépôt.
3. Build Command : `npm install`   Start Command : `npm start`
4. Valide : Render te donne une adresse https://xxxx.onrender.com à partager.
(Railway, Fly.io, un VPS, etc. fonctionnent aussi : il faut juste Node 18+.)
Le plan gratuit s'endort après un temps sans visite : le premier chargement peut durer ~1 minute.

## Fichiers
- `server.js`  : serveur HTTP + WebSocket, salles, anti-spam
- `game.js`    : moteur du jeu (manches, minuteurs, scores, énigmes générées)
- `questions.js` : banque de questions (Togo, Afrique, culture) : ajoute-en librement
- `public/index.html` : l'interface du jeu
