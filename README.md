# SAE Curs'Up

Bienvenue sur le projet Curs'Up. Cette application utilise Vue.js pour l'interface utilisateur
et FastAPI pour la logique backend, le tout orchestré via Docker.

##  Installation et lancement

### 1. Prérequis

- Docker installé.

### 2. Cloner le projet

```shell
git clone https://forge.univ-lyon1.fr/p2301778/sae_anne_3.git
cd sae_anne_3
```
Attention, une connexion a la forge lyon 1 est requise.

### 3. Lancer le docker

```shell
docker compose up --build
```

### 4. Générer la documentation front

```shell
cd sae_frontend
npm install -D vitepress
npm run docs:generate
npm run docs:dev
```

## Accès aux services

Frontend (Vue),http://localhost:8080

Backend (API),http://localhost:8000

Documentation API,http://localhost:8000/docs

Documentation Front, http://localhost:5173/
