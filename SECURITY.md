# Politique de sécurité

## Versions maintenues

Seule la dernière release publiée sur ce dépôt reçoit des correctifs de sécurité.

## Signaler une faille

Ne publiez pas de détails d’une faille dans une issue publique. Utilisez
**Security → Report a vulnerability** pour envoyer un signalement privé.
Si ce bouton n’est pas disponible, demandez au mainteneur de vous indiquer
un canal privé, sans divulguer les détails. Objectif de première réponse : 72 heures.

## Contrôles automatiques

| Contrôle | Outil | Quand | Bloquant |
| --- | --- | --- | --- |
| Secrets | Gitleaks | CI sur les PR vers `main` et sur `main` | Déploiement si le contrôle échoue |
| Dépendances | `npm audit`, Dependency Review | Audit en CI, revue sur les PR du dépôt public | Gravité haute ou critique pour le contrôle concerné |
| Analyse du code | CodeQL (JavaScript/TypeScript) | PR et push sur `main` du dépôt public | Selon le ruleset GitHub configuré |
| Durcissement | Helmet, limite de requêtes et limite JSON | Tests et vérification de l’en-tête après démarrage | CI ou déploiement si la vérification échoue |
| Provenance | SBOM CycloneDX et attestation GitHub | Paquet Node.js 24 et attestation sur `main` du dépôt public | Staging public si la vérification échoue |

Le staging du dépôt public s’exécute sur un runner hébergé par GitHub et
s’arrête à la fin du job. Les tâches de production persistante (déploiement
et restauration) sont réservées à la configuration privée, avec un runner
auto-hébergé autorisé.
