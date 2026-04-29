# Watchlist App

Application fullstack de gestion de watchlist de films.
Chaque utilisateur gère sa propre liste privée. Les admins voient toutes les listes.

## Stack

- Backend : NestJS 11, Prisma 6, PostgreSQL 16
- Frontend : React 19, Tailwind CSS
- Auth : JWT, bcrypt, 2FA par email
- Email local : MailHog
- Déploiement : Docker Compose

## Lancement

```bash
docker compose up --build
```

- Frontend : http://localhost:8080
- Backend : http://localhost:3000
- Swagger : http://localhost:3000/api
- MailHog : http://localhost:8025

La migration Prisma et le seed s'exécutent automatiquement au démarrage.

## Comptes de test

Mot de passe commun : `Password123.`

- admin@watchlist.local — rôle ADMIN
- alice@watchlist.local — rôle USER
- bob@watchlist.local — rôle USER

Tous les comptes seed ont l'email déjà vérifié. La 2FA reste active : un code est envoyé à chaque connexion, visible dans MailHog (http://localhost:8025).

## Fonctionnalités

### Authentification
- Inscription avec validation par email (lien cliquable dans MailHog)
- Authentification à 2 facteurs — code à 6 chiffres envoyé par email à chaque connexion
- JWT signé uniquement après validation du code 2FA

### Watchlist
- CRUD complet (ajout, modification, suppression)
- Statuts : À voir / En cours / Vu
- Note de 1 à 10, genre, notes personnelles
- **Affiche** : sélection parmi les posters disponibles ou upload d'une nouvelle image
- Ressource strictement privée — un utilisateur ne voit que ses propres films

### Rôles
- `USER` : accès à sa watchlist uniquement
- `ADMIN` : accès à toutes les watchlists via `GET /watchlist/admin/all`

### Technique
- Swagger documenté sur `/api` (avec authentification Bearer)
- DTOs validés avec `class-validator` (`whitelist: true`, `transform: true`)
- Images servies statiquement par le backend sur `/movies/:filename`

## Endpoints principaux

### Auth (publics)
- POST /auth/register — Inscription
- GET /auth/verify-email — Validation du lien email
- POST /auth/login — Connexion, envoie le code 2FA
- POST /auth/2fa/verify — Validation du code, retourne le JWT

### Watchlist (JWT requis)
- GET /watchlist — Mes films
- POST /watchlist — Ajouter un film
- PATCH /watchlist/:id — Modifier un film
- DELETE /watchlist/:id — Supprimer un film
- GET /watchlist/posters — Liste des affiches disponibles
- POST /watchlist/poster/upload — Uploader une nouvelle affiche
- GET /watchlist/admin/all — Tous les films (ADMIN uniquement)

## Posters disponibles

Les affiches sont stockées dans `back-nest-watchlist/public/movies/` et servies par le backend.
Affiches incluses par défaut :

- Avenger.jpg
- Avenger - infinity wars.jpg
- Catch me if you can.jpg
- Dune.jpg
- Harry Potter.jpg

De nouvelles affiches peuvent être ajoutées via le formulaire (bouton **+ Ajouter**) ou directement dans ce dossier.

## Seed

Pour réinitialiser les données de démonstration :

```bash
docker exec projetfinal-backend-1 node prisma/seed.js
```

Le seed est idempotent : il peut être relancé sans créer de doublons.

## Développement local (sans Docker)

```bash
# Backend
cd back-nest-watchlist
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev

# Frontend (dans un autre terminal)
cd front-react-watchlist
npm install
REACT_APP_API_URL=http://localhost:3000 npm start
```
