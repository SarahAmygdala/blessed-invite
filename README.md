# Blessed Invite

Invitations digitales (mariage, anniversaire, baptême, réussite…) avec RSVP par invité et billet QR code pour l’entrée le jour J.

## Démarrer

```powershell
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

| Page | Adresse |
|---|---|
| **Site commercial** : accueil | `/` |
| Catalogue des modèles (démos en direct) | `/modeles` |
| Offres, comparatif, calculateur | `/offres` |
| Formulaire de commande (remplace Google Form) | `/commander` |
| Admin : commandes reçues | `/admin/commandes` |
| Invitation (lien général) | `/e/rina-et-tojo` |
| Invitation personnelle | `/e/rina-et-tojo?g=RAKOTO2027` |
| Billet QR (invité confirmé) | `/billet/ANDRY2027` |
| Offre Essentiel (lien unique) | `/e/mialy-30-ans` |
| Admin (mot de passe démo : `admin`) | `/admin` |
| Scanner jour J | `/admin/scan` |

Sans configuration, l’app tourne en **mode démo** : les données sont dans `data/db.json`. `npm run reset-demo` remet les données de départ.

## Identité visuelle

- Polices de marque (Google Fonts, licence libre OFL) : **Cinzel** pour les titres et le logo, **Jost** pour le texte.
  Pour en changer : l’URL `FONTS_URL` dans `app/layout.tsx` et les variables `--font-display` / `--font-body` dans `app/globals.css`.
- Palette (variables `--bi-*` dans `app/globals.css`) : onyx `#0E0C0B`, espresso `#1A1613`, ivoire `#F6F0E7`, champagne `#E8D5B5`, or `#C9A46A`, bordeaux `#6B2337`.
- Illustrations au trait : `components/site/Illustrations.tsx` (animées à l’apparition).

## Avant la mise en ligne

Remplir vos vraies coordonnées dans **`lib/site.ts`** : numéro WhatsApp, e-mail, réseaux sociaux, numéros MVola / Orange Money / Airtel Money, délai de création.

## Parcours d’une commande

1. Le client choisit un modèle sur `/modeles` puis remplit `/commander` (prix recalculé côté serveur).
2. Il reçoit une référence `BI-XXXXXX` et les instructions de paiement, et vous écrit sur WhatsApp.
3. Dans `/admin/commandes`, vous changez le statut (confirmée, payée…) puis cliquez **Créer l’invitation** : un brouillon est généré avec ses infos.
4. Vous complétez le contenu (photos, musique, textes) dans la fiche de l’événement, envoyez l’aperçu, puis **Publiez**.

## Les 3 offres (`lib/plans.ts`)

| Offre | Prix | Liens | RSVP | QR | Tables | Invitations |
|---|---|---|---|---|---|---|
| Essentiel | 60 000 Ar | 1 lien partagé | — | — | — | — |
| RSVP | 110 000 Ar | 1 par invité | ✓ | — | — | 200 |
| Premium | 170 000 Ar | 1 par invité | ✓ | ✓ | ✓ offerte | 200 |

Packs en plus (RSVP et Premium) : +100 invitations = 55 000 Ar, +200 = 110 000 Ar → champ `extraGuests` de l’événement.
Une « invitation » = un lien personnel ; elle peut couvrir plusieurs places (couple, famille).

## Organisation du code

```
app/
  e/[slug]/          page d’invitation (choisit le modèle de l’événement)
  billet/[token]/    billet avec QR code
  admin/             tableau de bord, gestion des invités, scanner
  api/               rsvp, check-in, gestion des invités, export
components/
  invite/            briques partagées : enveloppe, compte à rebours, RSVP…
  templates/         un dossier par modèle (composant + CSS)
lib/
  plans.ts           règles des offres
  store/             données : démo (JSON) ou Supabase
  tokens.ts          codes d’invités + signature des QR
supabase/installation.sql  à coller dans Supabase : tables, dossier des photos, démos (fabriqué par generer-installation.mjs)
```

## Créer un nouveau modèle

1. Copier `components/templates/elegance/` vers `components/templates/<nom>/`.
2. Changer les couleurs (variables en haut du CSS), les polices, les ornements, l’ordre des sections.
3. L’ajouter dans `lib/templates.ts`.
4. Mettre `template: '<nom>'` sur l’événement.

## Passer en production

1. Créer un projet sur supabase.com, puis coller tout `supabase/installation.sql` dans le SQL Editor et cliquer sur Run (tables, dossier public `uploads` et démos). Il peut être relancé après une mise à jour des démos.
2. Dans Vercel, remplir les variables de `.env.example` : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `TICKET_SECRET`, `NEXT_PUBLIC_SITE_URL`.
3. Déployer. Pour tester la vraie base en local, copier `.env.example` en `.env.local` avec les mêmes valeurs.

## Prochaines étapes

- Formulaire admin pour créer un événement (aujourd’hui : données de démo / insertion directe en base).
- Upload des photos et de la musique (Supabase Storage).
- Plan de table visuel, espace client, envoi WhatsApp automatique.
- Autres modèles : anniversaire festif, baptême pastel, réussite moderne.
