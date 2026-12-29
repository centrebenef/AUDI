# Audi Studio

Site automobile indépendant en français. Le catalogue propose onze modèles Audi et 51 photographies haute définition provenant des pages officielles Audi MediaCenter.

## Démarrage

~~~powershell
python server.py
~~~

Ouvrir http://localhost:8000. Le port peut être modifié avec la variable PORT.

## Fonctionnalités

- Accueil éditorial avec sélection de modèles
- Catalogue avec recherche et filtres
- Fiches techniques et choix de motorisations documentées
- Galerie spatiale interactive avec photos officielles, navigation au clavier et agrandissement
- Configurateur et configurations enregistrées dans le navigateur
- Comparateur de deux versions
- Formulaires d’essai et de contact enregistrés dans SQLite
- Interface responsive

Les demandes sont stockées dans studio.sqlite3. STUDIO_DB permet de choisir un autre fichier. La confirmation correspond à un enregistrement local. Aucun rendez-vous n’est transmis à une concession.

## Sources et construction

models.json contient les caractéristiques et les liens techniques Audi. photo-manifest.json documente les URL officielles, crédits et conditions de chaque photographie. Les fichiers originaux se trouvent dans public/photos.

~~~powershell
python build.py
python build.py --download
~~~

La première commande vérifie les photographies et synchronise les données publiques. La seconde récupère uniquement les fichiers manquants auprès des URL Audi documentées.

Audi indique « Use for editorial purposes free of charge » pour les photographies utilisées. Vérifier les autorisations nécessaires avant une diffusion commerciale. Les photos peuvent représenter une finition différente de la motorisation sélectionnée.

## TUPOLEV

Le skill interdit l’importation de photographies et impose un rendu C++ procédural. La demande explicite de photographies officielles impose ici une exception à cette règle. La galerie utilise des plans photographiques en perspective CSS. Elle ne fournit pas de maillage 3D du véhicule ni de rotation continue à 360°.

## Tests

~~~powershell
npm install
npm test
~~~

Les tests utilisent Microsoft Edge sur Windows. Définir BROWSER_PATH pour un autre navigateur Chromium compatible. Ils démarrent un serveur temporaire sur le port 18765 et utilisent une base SQLite distincte.

Les parcours vérifiés comprennent le catalogue, la galerie, l’agrandissement, le choix de motorisation, les configurations enregistrées, le comparateur, les formulaires et l’affichage mobile.

Une mise en ligne publique nécessite une infrastructure adaptée au traitement et à la conservation des données personnelles, ainsi qu’un raccordement à un service de réservation si nécessaire.
