# Portfolio de Baye Talla Thiam

Vite 7, Tailwind CSS 4 (compilé), TypeScript strict. Node 20.19 ou plus récent.

## Démarrer
    npm install
    npm run dev          # développement
    npm run build        # vérification des types et build dans dist/
    npm run preview      # test local du build

## Personnaliser
1. `src/config.ts` : e-mail, LinkedIn, GitHub, WhatsApp, liens et statuts des projets. Un lien vide reste masqué.
2. `public/cv-baye-talla-thiam.pdf` : déposez votre CV sous ce nom.
3. `index.html` : photo (commentaire dans la section À propos), captures de projets, périodes du Parcours, balise `canonical` et `og:url` une fois le domaine connu.

## Déployer
Netlify, Vercel ou Cloudflare Pages : commande `npm run build`, dossier de sortie `dist`.
