# devops-projet

![CI/CD](https://github.com/sofiane-h3/devops-projet/actions/workflows/ci-cd.yml/badge.svg)

API de gestion de tâches (Node.js, Express) fournie pour le projet DevOps en binôme.
L'application est complète et testée : votre travail porte uniquement sur le pipeline CI/CD
et sur la façon de travailler à deux avec GitHub.

> Remplacez cette ligne par les noms du binôme et le badge de statut du pipeline.

## Démarrer

Prérequis : Node.js 22 ou plus (déjà installé dans GitHub Codespaces).

```bash
npm ci          # installe exactement les versions du package-lock.json
npm run lint    # vérifie le style du code
npm test        # lance les 12 tests
npm start       # démarre l'API sur http://localhost:3000
```

## Routes

| Route | Rôle | Réponses |
| --- | --- | --- |
| `GET /` | Message et version déployée | 200 |
| `GET /health` | État de l'application | 200 |
| `GET /tasks` | Liste des tâches | 200 |
| `POST /tasks` | Crée une tâche à partir de `{ "title": "..." }` | 201, 400 |
| `GET /tasks/:id` | Lit une tâche | 200, 404 |
| `PATCH /tasks/:id` | Modifie `done` à partir de `{ "done": true }` | 200, 400, 404 |
| `DELETE /tasks/:id` | Supprime une tâche | 204, 404 |

Les tâches sont gardées en mémoire : la liste repart à zéro à chaque redémarrage.
La version affichée par `GET /` vient de la variable d'environnement `APP_VERSION`.

## Exemples

```bash
curl -s localhost:3000/tasks
curl -s -X POST localhost:3000/tasks -H 'Content-Type: application/json' -d '{"title":"Préparer la démo"}'
curl -s -X PATCH localhost:3000/tasks/1 -H 'Content-Type: application/json' -d '{"done":true}'
curl -s -X DELETE localhost:3000/tasks/1 -o /dev/null -w '%{http_code}\n'
```

## Pipeline et démo

Projet réalisé en solo par `sofiane-h3`.

- Toute modification passe par une issue et une pull request vers `main`. Sur le dépôt public, le ruleset exige le check `ci`.
- La CI installe les dépendances, vérifie le code, exécute les tests et publie `app.zip`.
- Le runner du Codespace déploie automatiquement en staging sur le port 3001 après une fusion.
- En mode solo, la production sur le port 3002 se déclenche depuis Actions avec l’option de déploiement. Elle attend que le staging réussisse.
- `GET /` affiche le commit déployé. `GET /health` vérifie que l’API répond.
- Le runner est réservé à la démonstration sur le dépôt privé. Le retrait du runner précède la remise en public.
