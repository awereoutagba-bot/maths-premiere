# Maths au lycée, Excellencia Education

Seconde CD, Première D et Terminale D. Site statique : aucun serveur, aucune donnée envoyée. L'élève se connecte avec son nom et son identifiant ; son compte et ses notes restent dans son navigateur.

- `index.html`, `style.css`, `app.js`, `programme.js`, `a-propos.js` : les pages, l'apparence, le fonctionnement et la liste des chapitres.
- `cours/<classe>/` : un fichier par chapitre (cours, figures, exercices, corrections, cas pratiques au Togo).
- `questions/<classe>/` : 14 questions par chapitre. `q` question, `o` choix (le premier est le bon), ou `n` nombre attendu avec sa tolérance `t`, `e` explication.
- `videos/<classe>/` : `NN.mp4` vidéo du chapitre, `NN-1.mp4`, `NN-2.mp4` extraits, `NN.jpg` image, `NN.js` texte minuté.
- `epreuves/<classe>/` : devoirs 1 à 3 et compositions des trimestres 1 à 3, sujets et corrigés en PDF. `bac-NN` et `ds-1` : épreuves Excellencia, un sujet et un corrigé par épreuve.

## Modifier

Les textes et les outils sont dans `sources/`. Il faut Node.js, puis `npm install`.

- Cours et questions : changer `src/<classe>/NN.md`, puis `node build.js <dossier du site>`.
- Épreuves : changer `src/epreuves/<classe>.txt`, puis `node epreuves.js <dossier du site>` (Playwright et Chromium). Le total de 20 points est vérifié.
- Vidéos : le texte est à la fin de chaque chapitre, après `@video`. `videos/parse.js` prépare les phrases, `videos/tts.py` les lit (voix de synthèse Kokoro, `ff_siwis`), puis `node video.js <dossier du site>` monte les vidéos (ffmpeg). La variable `VP` donne le dossier des voix.

Règles des examens, en haut de `app.js` : 10 questions par chapitre, deux bilans par classe, un examen final, 14/20 pour valider.

Mise en ligne : déposer tout le dossier à la racine d'un dépôt GitHub, puis activer GitHub Pages.
