# devops-projet

![CI/CD](https://github.com/sofiane-h3/devops-projet/actions/workflows/ci-cd.yml/badge.svg)

Projet DevSecOps réalisé en solo par `sofiane-h3`. Le projet automatise la validation, la livraison et la restauration d’une API de tâches Node.js/Express fournie par le formateur.

## Démarrer

Prérequis : Node.js 22 ou plus (déjà installé dans GitHub Codespaces).

```bash
npm ci          # installe exactement les versions du package-lock.json
npm run lint    # vérifie le style du code
npm test        # lance les tests automatisés
npm run test:coverage # contrôle le seuil de 80 % des lignes
npm start       # démarre l'API sur http://localhost:3000
```

## Routes

| Route | Rôle | Réponses |
| --- | --- | --- |
| `GET /` | Message et version déployée | 200 |
| `GET /health` | État de l'application | 200 |
| `GET /tasks` | Liste des tâches, filtrable par `?done=true` ou `?done=false` | 200 |
| `POST /tasks` | Crée une tâche avec une priorité facultative (`basse`, `normale` par défaut, `haute`) à partir de `{ "title": "..." }` | 201, 400 |
| `GET /tasks/:id` | Lit une tâche | 200, 404 |
| `PATCH /tasks/:id` | Modifie `done` à partir de `{ "done": true }` | 200, 400, 404 |
| `DELETE /tasks/:id` | Supprime une tâche | 204, 404 |
| `GET /stats` | Renvoie `total`, `done` et `todo` | 200 |

Les tâches sont gardées en mémoire : la liste repart à zéro à chaque redémarrage.
La version affichée par `GET /` vient de la variable d'environnement `APP_VERSION`.

## Exemples

```bash
curl -s localhost:3000/tasks
curl -s -X POST localhost:3000/tasks -H 'Content-Type: application/json' -d '{"title":"Préparer la démo"}'
curl -s -X PATCH localhost:3000/tasks/1 -H 'Content-Type: application/json' -d '{"done":true}'
curl -s -X DELETE localhost:3000/tasks/1 -o /dev/null -w '%{http_code}\n'
```

## Organisation et pipeline

Les changements passent par une issue, une branche et une PR vers `main`. Pour M2, la PR volontairement rouge a été bloquée puis fermée sans fusion. La protection de `main` a été démontrée lorsque le dépôt était public. Le dépôt a été passé en privé pour la phase de déploiement avec runner auto-hébergé. Sur le forfait utilisé, le ruleset ne s’applique pas dans ce mode. Le passage par PR a été conservé, sans approbation par un binôme.

| Job | Déclenchement et rôle |
| --- | --- |
| `ci-matrix` | Sur PR vers main, push sur main et lancement manuel. Installe via npm ci, exécute l’audit npm, ESLint et les tests sur Node.js 22 et 24. Seul Node.js 24 construit et publie `app.zip` et la SBOM, conservés 7 jours. |
| `ci` | Résume le résultat de toute la matrice sous le nom du contrôle obligatoire. |
| `secrets` | Gitleaks analyse l’historique Git disponible et bloque le passage à staging si le scan échoue. |
| `dependency-review` | Analyse les changements de dépendances sur les PR du dépôt public. |
| `provenance` | Atteste `app.zip` sur `main` si le dépôt est public et vérifie l’intégrité du paquet. |
| `deploy-staging` | Vérifie le paquet sur le port 3001, contrôle `/health`, les en-têtes et le commit servi, puis crée et relit une tâche. |
| `deploy-production` | Après staging, uniquement en configuration privée et sur lancement manuel avec l’option production cochée. Déploie sur 3002 et valide santé et commit en lecture seule. |
| `release` | Après production réussie, crée le tag v1.0.N sur le commit livré, avec N égal au numéro du run. Seul ce job reçoit contents: write. |

[Workflow CI/CD](.github/workflows/ci-cd.yml) · [Run historique complet](https://github.com/sofiane-h3/devops-projet/actions/runs/47184152498) · [Run de la matrice et du seuil de 80 %](https://github.com/sofiane-h3/devops-projet/actions/runs/47201006408)

[Dependabot](.github/dependabot.yml) vérifie chaque semaine npm et GitHub Actions. Ses PR passent par la même CI.

## Déploiement et vérification

En configuration privée, le runner Linux x64 est hébergé dans un Codespace avec le label `devops-projet`. Pour redémarrer un runner déjà configuré, exécuter `cd ~/actions-runner && ./run.sh` dans le premier terminal. Garder le Codespace actif. Lancer la production depuis **Actions → CI/CD → Run workflow**, sur `main`, avec la case de déploiement cochée. Tester l’API dans un deuxième terminal du même Codespace.

~~~bash
curl -fsS http://localhost:3001/health
curl -fsS http://localhost:3002/
curl -fsS http://localhost:3002/stats
~~~

`GET /` affiche le SHA du commit déployé. L’historique des déploiements et les [releases](https://github.com/sofiane-h3/devops-projet/releases) permettent de retrouver les versions. Retirer le runner avant de remettre le dépôt en public.

## Livraisons et incident

| Étape | Résultat et preuve |
| --- | --- |
| M2 | [PR #6](https://github.com/sofiane-h3/devops-projet/pull/6) : le test attend 201 pour une tâche inexistante, l’API répond 404 et la fusion est bloquée. |
| L1 | [PR #18](https://github.com/sofiane-h3/devops-projet/pull/18) : filtres par état, livrés avec v1.0.23. |
| L2 | [PR #24](https://github.com/sofiane-h3/devops-projet/pull/24) : ajout de GET /stats, testé en production. |
| L3 | [PR #26](https://github.com/sofiane-h3/devops-projet/pull/26) : ajout de priority. [CI rouge](https://github.com/sofiane-h3/devops-projet/actions/runs/47176650444) avant adaptation des tests, puis [CI verte](https://github.com/sofiane-h3/devops-projet/actions/runs/47176756013). |
| L4 et R2 | [PR #28](https://github.com/sofiane-h3/devops-projet/pull/28) : incident volontaire. POST /tasks crée une tâche, mais le total reste à 0 car le cache ne se rafraîchit pas. |
| R1 et R3 | Le [workflow de rollback](.github/workflows/rollback.yml) redéploie v1.0.30. Le port 3002 a de nouveau servi faed920 et le total est passé de 0 à 1 après création. |
| R4 | [PR #30](https://github.com/sofiane-h3/devops-projet/pull/30) : retrait du cache de main pour éviter de redéployer le bug. |
| L5 et R5 | [PR #32](https://github.com/sofiane-h3/devops-projet/pull/32) : le test de non-régression échoue avec L4. Avec le correctif, 17 tests passent et la vérification locale indique 100 % de couverture des lignes. [Post-mortem #29](https://github.com/sofiane-h3/devops-projet/issues/29) clos, durée de restauration non mesurée. |

Pour reproduire le rollback en configuration privée, lancer **Actions → Rollback production → Run workflow**, branche `main`, avec `version: v1.0.30`. Puis vérifier le SHA et répéter la recette avant/après création. Le rollback modifie la version servie en production, tandis que le revert corrige le code de `main`.


## Matinée DevSecOps

Voir [la politique de sécurité](SECURITY.md) pour les protections et le signalement
des failles. Sur le dépôt public, le paquet est démarré et vérifié dans un staging
temporaire sur un runner GitHub. Les tâches de production persistante et de rollback
sont réservées à la configuration privée.
