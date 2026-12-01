# Module Partenaires & Mécènes — documentation

Phase 1 livrée : socle de rôles, modèles de données, API publique,
page publique et module d'administration.

---

## 1. Variables d'environnement

À ajouter dans `.env.local` et dans Vercel (Settings → Environment Variables).

| Variable | Obligatoire | Rôle |
|---|---|---|
| `PARTNERSHIPS_EMAIL` | non | Adresse de réception des demandes. Repli : réglage en base, puis `ASSO_EMAIL`. |
| `BLOB_READ_WRITE_TOKEN` | pour la phase 3 | Jeton Vercel Blob (logos, pièces jointes, documents). |

Les variables existantes (`MONGODB_URI`, `BREVO_API_KEY`, `ASSO_EMAIL`,
`ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`,
`ADMIN_COOKIE_NAME`) restent inchangées.

L'adresse de réception est modifiable sans redéploiement via le document
`PartnershipSettings` (champ `notificationEmail`).

---

## 2. Rôles et permissions

Quatre rôles, définis dans `lib/permissions.ts` :

| Rôle | Portée |
|---|---|
| `presidence` | Supervise, valide et **publie** les partenaires. Lit les montants. |
| `secretariat` | Traite les demandes, gère les fiches, les documents, le contenu. **Ne lit pas les montants.** |
| `tresorerie` | Lit et saisit les contributions, y compris financières. Ne modifie pas les fiches. |
| `admin` | Rôle technique, accès complet. C'est celui de l'administrateur défini par variables d'environnement. |

### Compatibilité

L'administrateur historique (`ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH`)
fonctionne exactement comme avant et reçoit le rôle `admin`. Il sert de
compte de secours si la base est indisponible. Les sessions déjà émises
restent valides.

### Créer un compte nominatif

Le modèle `AdminUser` est en place et la connexion le reconnaît, mais
**l'interface de création de comptes n'est pas encore construite**
(phase 2). En attendant, insérer un document manuellement :

```js
db.adminusers.insertOne({
  email: "prenom.nom@vwakiltirel-asso.org",
  firstName: "Prénom",
  lastName: "Nom",
  passwordHash: "<hash bcrypt>",
  role: "secretariat",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
});
```

Générer le hash : `node -e "console.log(require('bcryptjs').hashSync('motdepasse', 10))"`

Désactiver un compte (`isActive: false`) coupe l'accès immédiatement,
sans attendre l'expiration du cookie : la session est revérifiée en base
à chaque requête.

---

## 3. Fichiers créés

### Socle
- `lib/permissions.ts` — matrice rôles / permissions
- `lib/admin-guard.ts` — `requirePermission()`, garde serveur des routes admin
- `lib/rate-limit.ts` — limiteur générique (compte les envois, pas que les échecs)
- `models/AdminUser.ts`
- `lib/admin-session.ts` *(modifié)* — la session porte le rôle et l'id du compte

### Module
- `lib/partnerships/constants.ts` — vocabulaire métier partagé
- `lib/partnerships/content.ts` — contenu éditorial (FAQ, formes de soutien, étapes)
- `lib/partnerships/emails.ts` — gabarits HTML des deux e-mails
- `lib/partnerships/settings.ts` — réglages, avec repli sur les valeurs par défaut
- `lib/validators/partnershipSchema.ts` — validation partagée client / serveur
- `models/Partner.ts`, `PartnershipRequest.ts`, `PartnershipContribution.ts`,
  `PartnershipActivity.ts`, `PartnershipDocument.ts`, `PartnershipSettings.ts`,
  `PartnerTestimonial.ts`

### API
- `app/api/partenariats/route.ts` — dépôt public
- `app/api/admin/partenariats/demandes/route.ts` — liste
- `app/api/admin/partenariats/demandes/[id]/route.ts` — détail, mise à jour, suppression
- `app/api/admin/partenariats/demandes/export/route.ts` — export CSV
- `app/api/admin/partenariats/partenaires/route.ts` — liste, création
- `app/api/admin/partenariats/partenaires/[id]/route.ts` — mise à jour, publication

### Interface
- `app/partenaires-mecenes/page.tsx` — page publique, 13 sections
- `components/partenaires/` — formulaire, grille, FAQ, cartes, compteurs, contexte
- `app/(admin)/admin/partenariats/` — tableau de bord, demandes, partenaires
- `components/admin/partenariats/` — CRM et gestion des fiches

### Tests
- `__tests__/partnership-validator.test.ts` — 17 cas
- `__tests__/permissions.test.ts` — 12 cas

### Modifiés
- `app/sitemap.ts`, `components/layout/Header.tsx`, `components/layout/Footer.tsx`,
  `app/(admin)/admin/layout.tsx`, `app/api/admin/login/route.ts`

---

## 4. Garde-fous implémentés

| Exigence | Mise en œuvre |
|---|---|
| Aucun faux succès | L'API renvoie 500 si l'enregistrement échoue. Vérifié : base coupée → 500. |
| Aucun logo sans autorisation | Publication refusée tant que `logoUsageAuthorized` est faux. |
| Aucune promesse fiscale | Mention prudente par défaut, remplaçable seulement si `taxEligibilityConfirmed`. |
| Aucun lien mort | Les documents publics exigent un `fileUrl` non vide. |
| Aucun témoignage non autorisé | Exige `isPublished` **et** `authorizationConfirmed`. |
| Aucun chiffre inventé | Les indicateurs à `null` sont masqués. |
| Cloisonnement financier | `estimatedAmount` retiré de la projection pour les rôles non autorisés, y compris dans l'export CSV. |
| Pas d'inscription newsletter | Aucun appel à Brevo Contacts dans le parcours. |
| Protection anti-spam | Honeypot + délai minimal de 3 s + 5 envois/h par IP. |
| Journalisation | Chaque changement de statut, note, attribution et export est tracé dans `PartnershipActivity`. |
| Injection CSV | Les valeurs commençant par `=`, `+`, `-`, `@` sont préfixées. |
| Données personnelles | L'IP est stockée hachée, jamais en clair. |

---

## 5. Reste à faire

### Phase 2 — Administration
- Interface de gestion des comptes et des invitations
- Fiche détaillée d'une demande avec historique complet
- Conversion d'une demande acceptée en fiche partenaire
- Saisie et suivi des contributions
- Rappels de renouvellement

### Phase 3 — Fichiers (Vercel Blob)
- Upload des logos, pièces jointes et documents
- Stockage privé des conventions
- Contrôle de type et de taille

### Phase 4 — Google Workspace
Nécessite un compte de service et le partage du Drive
« 04 - Partenariats et subventions ». Non commencé.

### Contenu administrable
Le modèle `PartnershipSettings` existe et la page le lit déjà, mais
l'écran d'édition reste à construire. En attendant, les réglages se
modifient directement en base.

---

## 6. Points DNS à traiter

Constatés le 1er décembre 2026 sur `vwakiltirel-asso.org` :

- **MX** → `smtp.google.com` : Google Workspace actif, le domaine reçoit bien.
  Vérifier que l'alias `partenariats@` existe.
- **SPF absent** : plus aucun enregistrement `v=spf1`. Brevo envoie au nom
  du domaine ; sans SPF, les e-mails risquent le dossier indésirable.
- **DMARC absent**.

Correctifs recommandés (chez Namecheap, type TXT, hôte `@` pour le SPF) :

```
v=spf1 include:_spf.google.com include:spf.brevo.com ~all
```

Et un DMARC en observation, hôte `_dmarc` :

```
v=DMARC1; p=none; rua=mailto:vwakiltirel.asso@gmail.com
```

À confirmer avec la documentation Brevo avant application : un SPF
erroné dégrade la délivrabilité plus qu'il ne l'améliore.
