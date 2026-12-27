# Le Petit Pilote

Un jeu de géographie en 3D pour les enfants d'environ 5 ans, même s'ils ne lisent pas encore. Tout est dit à voix haute, en français ou en anglais.

**Jouer : https://guillaumev39.github.io/petit-Pilote/**

- 60 pays à retrouver sur le globe, avec un personnage ou un symbole, un drapeau et des anecdotes
- 13 mers, océans et pôles, chacun avec son animal
- L'enfant cherche d'abord sans aide ; les indices arrivent en cas d'hésitation, ou avec l'ampoule
- Le rythme s'adapte, et ce qui a été raté revient plus vite
- Aucun compte, aucune publicité, aucun achat ; la progression reste dans l'appareil

## Sur iPad ou iPhone

Ouvrir le lien dans Safari, toucher Partager puis « Sur l'écran d'accueil ». Le jeu a alors son icône et s'ouvre en plein écran. Après une première partie avec internet, il se relance sans connexion.

## Technique

Site statique, sans build ni requête extérieure. `textes.js`, `pays2.js` et `mers.js` contiennent les phrases (changer un texte ne change pas la voix enregistrée), `monde.js` le globe, `jeu.js` le déroulé, `son.js` les voix, la musique et les bruitages. `formes.js` contient les modèles 3D compressés, `modeles.js` les assemble, `matiere.js` l'aspect argile.

À chaque mise à jour, changer le `?v=N` dans `index.html`, `interface.js`, `jeu.js` et `sw.js`.

## Crédits

- Modèles 3D, musiques et bruitages : originaux
- Frontières : Natural Earth (domaine public), simplifiées
- 3D : three.js (MIT)
- Drapeaux : flag-icons (MIT)
- Polices : Fredoka, Nunito et Fraunces (SIL OFL 1.1)
- Instruments : MuseScore General (MIT)
- Voix de synthèse : Kokoro (Apache 2.0) et Piper, d'après le corpus SIWIS (CC-BY 4.0) en français et Cori (domaine public) en anglais
