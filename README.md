# Power is Knowledge

Un quiz de soirée pour 2 à 6 joueurs. Le Mac fait tourner le jeu, la télé l’affiche, les téléphones répondent. Rien à installer sur les téléphones.

## Installer (une seule fois, avec Internet)

1. Installe Node.js, version LTS, depuis <https://nodejs.org>.
2. Ouvre l’application **Terminal**, tape `cd ` avec une espace, glisse le dossier `power-is-knowledge` dans la fenêtre, puis appuie sur Entrée.
3. Tape `npm install` et attends la fin.

## Jouer

1. Branche le Mac à la télé en HDMI.
2. Dans le Terminal, toujours dans le dossier du jeu, tape `npm start`. La page de la télé s’ouvre toute seule.
3. Glisse-la sur la télé et appuie sur **F** pour le plein écran.
4. Chaque joueur scanne le QR code, avec un téléphone connecté **au même Wi-Fi que le Mac**.

5. Clique une fois sur la page de la télé pour activer le son : les navigateurs l’exigent.

Le premier inscrit est l’hôte : il lance la partie, choisit une partie courte ou complète et règle le reste avec le bouton « Réglages » (difficulté, coup de pouce, pouvoirs, défis, thèmes, volume). Pendant la partie, le bouton « Gérer » permet de mettre en pause, passer une étape ou retirer un joueur.

## Le déroulé

1. **Décennie** : au début de chaque manche, on vote pour les années 90, 2000, 2010 ou 2020.
2. **Thème** : avant chaque question, on vote pour un thème de cette décennie, en secret.
3. **Constat des votes** : les personnages courent vers leur porte. C’est le seul moment où un joueur peut appuyer sur « J’impose ma porte ! ». Son choix l’emporte alors sur celui de tous les autres. Une seule fois par partie.
4. **Pouvoirs** : chacun en choisit un et une cible. Le malus s’écarte au doigt et disparaît seul après 10 secondes (5 en finale). Deux malus identiques s’empilent : deux cadenas, c’est deux cadenas à ouvrir sur chaque réponse. Les bombes ne bougent pas : en toucher une bloque les réponses pendant une demi-seconde.
5. **Question** : elle s’affiche sur la télé, les réponses seulement sur les téléphones. Une bonne réponse vaut 500 points, jusqu’à 1 000 si elle est rapide.
6. **Défi** entre les manches : relier des paires ou trier des mots. +100 par bonne réponse, −50 par erreur.
7. **Finale** : le score donne la marche de départ. La bonne réponse la plus rapide fait monter de 2 marches, les autres de 1. Le premier en haut de la pyramide gagne. Attention : à partir de la marche 5, chaque question arrive avec 2 malus automatiques.
8. **Podium**, puis classement complet.

Une partie complète compte 3 manches de 3 questions et 2 défis ; une courte, 2 manches de 3 questions et 1 défi.

**Manche collective.** En deuxième manche, un même geste (moufle, main opposée ou petit doigt) remplace les pouvoirs pour les deux premières questions. Pour la troisième, mémorisez les quatre cases pendant 5 secondes. Vous avez ensuite 2 secondes pour passer le téléphone derrière la tête. À la cloche, la télé révèle la question et vous pouvez répondre. Ce mode est désactivé si les pouvoirs sont réglés sur « aucun ».

**La difficulté** monte doucement au fil des manches (de ★ à ★★★). Les réglages permettent de l’adoucir ou de la corser.

**Le coup de pouce** : à partir de la 2e manche, le dernier tiers du classement passe en « turbo » s’il a au moins 400 points de retard sur le premier : points × 1,5 et un pouvoir de plus au choix. En finale, une bonne réponse fait monter d’une marche de plus ceux qui ont au moins 3 marches de retard. Il se coupe dans les réglages.

**Raccourcis sur la télé :** F plein écran, M musique, B bruitages.

## Essayer sans invités

En bas de la page de la télé :

- **Ajouter un robot** : un joueur automatique, qui vote, attaque, répond et fait les défis. L’hôte peut aussi en ajouter depuis son téléphone et régler leur niveau.
- **Ouvrir un téléphone de test** : une fenêtre qui se comporte comme un téléphone, directement sur le Mac. Tu peux en ouvrir plusieurs.
- **Lancer la partie** : marche aussi avec des robots seuls.

Pour arrêter : `Ctrl + C` dans le Terminal. Les photos ne sont gardées qu’en mémoire et disparaissent à ce moment-là.

## Si un téléphone ne se connecte pas

- **Le Mac pose une question sur les connexions entrantes** : réponds « Autoriser ». Si tu as refusé : Réglages Système, Réseau, Coupe-feu, Options, puis autorise `node`.
- **Wi-Fi « invité »** : beaucoup de box empêchent les appareils invités de se voir. Mets tout le monde sur le Wi-Fi principal.
- **Téléphone en 4G/5G ou avec un VPN** : active le Wi-Fi et coupe le VPN, sur le téléphone comme sur le Mac.
- **Mauvaise adresse affichée** : le Terminal propose d’autres adresses, par exemple `IP=192.168.1.20 npm start`.
- **« Connexion non sécurisée »** : c’est normal, le jeu reste sur ton réseau.

Si un téléphone se verrouille, il suffit de le rouvrir : le joueur retrouve sa place, son score et sa photo.

## Ajouter tes questions

Ouvre `questions/perso.json` avec TextEdit et ajoute tes questions entre les crochets, séparées par des virgules :

```json
{
  "categorie": "Entre nous",
  "questions": [
    { "question": "Qui a brûlé la bûche de Noël ?", "reponses": ["Tonton", "Mamie", "Le chien", "Personne"], "bonne": 0, "niveau": 1 }
  ]
}
```

Ces questions apparaissent comme un thème « Entre nous », quelle que soit la décennie. Il en faut au moins 3 ou 4 pour ne pas tomber toujours sur les mêmes.

`niveau` va de 1 (facile) à 3 (difficile). `bonne` est la position de la bonne réponse : 0 pour la première, 3 pour la dernière. L’ordre est mélangé pendant le jeu. Relance `npm start` ensuite : les questions mal écrites sont signalées dans le Terminal et ignorées.

Les défis sont dans `defis/paires.json` (au moins 6 paires chacun) et `defis/tris.json` (au moins 6 mots de chaque côté).

Le jeu se souvient des questions déjà posées. Pour repartir de zéro, supprime le fichier caché `.questions-vues.json`.

## Pour les curieux

- `questions/annees-90.json` et les trois autres contiennent les questions, avec leur thème et leur niveau.
- Les crédits des sons sont dans `client/sons/CREDITS.md`.
- `server/` : règles du jeu, questions et réseau. `client/tv/` : la 3D. `client/phone/` : les téléphones.
- `npm test` lance les tests, dont une partie complète avec 6 faux joueurs.
