# @crepuscule/ui

Composants Angular génériques (standalone, signals, zoneless), styles Tailwind CSS v4 et sprite d'icônes, partagés entre projets. Le paquet frère `@crepuscule/core` (`packages/core`) fournit les utilitaires TypeScript purs dont il dépend.

| Document | Contenu |
| --- | --- |
| `README.md` (ce fichier) | installation dans un autre projet, configuration, procédure de refactoring |
| [`COMPONENTS.md`](./COMPONENTS.md) | catalogue complet : chaque composant, directive, pipe, service, jeton, type et style, avec ses entrées / sorties |
| `showcase/` | vitrine exécutable (`npm start`) : chaque composant en situation |
| `CHANGELOG.md` | historique des versions |

## Sommaire

1. [Prérequis](#prérequis)
2. [Installer la librairie dans un autre projet Angular](#installer-la-librairie-dans-un-autre-projet-angular)
3. [Configuration](#configuration)
4. [Refactorer un projet vers la librairie](#refactorer-un-projet-vers-la-librairie)
5. [Pièges connus](#pièges-connus)
6. [Libellés](#libellés)
7. [Visionneuse PDF extensible](#visionneuse-pdf-extensible)
8. [Développement de la librairie](#développement-de-la-librairie)

## Prérequis

| Dépendance | Version | Remarque |
| --- | --- | --- |
| `@angular/*` (`core`, `common`, `forms`, `router`, `platform-browser`) | `^22.1` | même version majeure que le projet cible |
| `rxjs` | `^7.8` | |
| `tailwindcss`, `@tailwindcss/postcss`, `postcss` | `^4.3` | Tailwind **v4** uniquement (syntaxe `bg-(--token)`) |
| `tslib` | `^2.8` | la librairie est compilée avec `importHelpers` |
| `pdfjs-dist` | `^6.4` | uniquement pour `ui-document-viewer` / `ui-attachment` (aperçu PDF) |
| `@crepuscule/core` | `^0.1.0` | à copier avec la librairie (voir ci-dessous) |

Options TypeScript attendues par les sources : `strict`, `noPropertyAccessFromIndexSignature`, `experimentalDecorators`, `isolatedModules`, `moduleResolution: bundler` (ou `node16`+), `strictTemplates`.

## Installer la librairie dans un autre projet Angular

La librairie se consomme **depuis ses sources** : le projet cible compile les fichiers de `packages/ui/src` avec son propre build Angular. Aucune publication n'est nécessaire.

### 1. Copier les dossiers

Copier **les deux dossiers** à la racine du projet cible :

```
<projet>/
  packages/
    core/   ← @crepuscule/core  (obligatoire : ui en dépend)
    ui/     ← @crepuscule/ui
```

Ne pas copier `node_modules`, `dist`, `dist-showcase`, `.angular`.

```bash
rsync -a --exclude node_modules --exclude dist --exclude dist-showcase --exclude .angular \
  /chemin/source/packages/core /chemin/source/packages/ui <projet>/packages/
```

### 2. Déclarer les workspaces

Dans le `package.json` racine du projet cible :

```json
{
  "workspaces": ["packages/*"],
  "dependencies": {
    "@crepuscule/core": "^0.1.0",
    "@crepuscule/ui": "^0.1.0",
    "pdfjs-dist": "^6.4.0",
    "tslib": "^2.8.1"
  },
  "devDependencies": {
    "tailwindcss": "^4.3.0",
    "@tailwindcss/postcss": "^4.3.0",
    "postcss": "^8.5.0"
  }
}
```

Puis, **à la racine uniquement** : `npm install`. Contrôler que les deux paquets pointent vers les dossiers copiés : `npm ls @crepuscule/core @crepuscule/ui` doit afficher `-> ./packages/…`.

Si le projet est un monorepo (client + serveur…), ajouter `"packages/*"` à ses `workspaces` existants et déclarer `"@crepuscule/ui": "file:../packages/ui"` dans le `package.json` de l'application Angular.

### 3. Construire `@crepuscule/core`

`core` est résolu depuis son `dist` : le construire avant tout build ou serveur de développement.

```bash
npm run build -w @crepuscule/core
```

Automatiser dans le `package.json` de l'application, sans quoi un clone neuf ne compile pas :

```json
"scripts": {
  "prestart": "npm run build -w @crepuscule/core",
  "prebuild": "npm run build -w @crepuscule/core"
}
```

### 4. Résoudre `@crepuscule/ui` vers les sources

Dans le `tsconfig.json` de l'application :

```json
{
  "compilerOptions": {
    "paths": {
      "@crepuscule/ui": ["./packages/ui/src/public-api.ts"]
    }
  }
}
```

Les styles et assets (`@crepuscule/ui/styles/*`, `@crepuscule/ui/assets/*`) se résolvent par le champ `exports` du `package.json` de la librairie : pas de `paths` pour eux.

### 5. Brancher Tailwind v4

`.postcssrc.json` à la racine de l'application :

```json
{ "plugins": { "@tailwindcss/postcss": {} } }
```

Feuille de styles globale (`src/styles.css`) :

```css
@import 'tailwindcss';
@import '@crepuscule/ui/styles/ui.css';

@source '../packages/ui/src';

@theme {
  --font-sans: 'Ma Police', sans-serif;
}
```

- `@source` est **obligatoire** : Tailwind v4 n'analyse pas les dossiers hors de l'application, sans lui les classes des gabarits de la librairie ne sont pas générées. Le chemin est relatif au fichier CSS.
- Si la librairie est installée dans `node_modules` (paquet publié) : `@source '../node_modules/@crepuscule/ui';`.
- La police n'est pas fournie : le projet déclare la sienne.
- Les jetons (`--primary`, `--secondary`, `--accent`, `--round-*`, thème sombre `[data-theme='dark']`…) se surchargent dans cette feuille, **après** l'import de `ui.css`. Liste dans [`COMPONENTS.md`](./COMPONENTS.md#styles-fournis).

### 6. Servir le sprite d'icônes (et pdf.js)

Sprite : copier `packages/ui/assets/icons/sprite.svg` vers `assets/icons/sprite.svg` de l'application. Soit par `angular.json` :

```json
"assets": [
  { "glob": "sprite.svg", "input": "packages/ui/assets/icons", "output": "assets/icons" }
]
```

soit par un script de pré-build (cas du projet d'origine, `client/scripts/copy-assets.mjs`, qui lance d'abord `scripts/generate-icon-sprite.mjs` pour tenir `ICON_SPRITE_VERSION` à jour).

Les icônes sont rendues par `<use href="assets/icons/sprite.svg?v=<version>#nom">` : le sprite doit être servi **depuis la même origine** que la page (un `<use>` vers un autre domaine est bloqué), avec `Content-Type: image/svg+xml`. L'URL changeant avec le contenu, un cache long est sûr (`Cache-Control: public, max-age=31536000, immutable`).

pdf.js (seulement si la visionneuse PDF est utilisée) : servir sous `pdfjs/<version de pdfjs-dist>/` les fichiers `build/pdf.min.mjs`, `build/pdf.worker.min.mjs` et les dossiers `cmaps`, `standard_fonts`, `wasm`, `iccs` de `node_modules/pdfjs-dist`. Script type :

```js
import { cpSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const pdfjs = join(root, 'node_modules', 'pdfjs-dist');
const { version } = JSON.parse(readFileSync(join(pdfjs, 'package.json'), 'utf8'));
const target = join(root, 'public', 'pdfjs');

rmSync(target, { recursive: true, force: true });
for (const [source, destination] of [
  ['build/pdf.min.mjs', 'pdf.min.mjs'],
  ['build/pdf.worker.min.mjs', 'pdf.worker.min.mjs'],
  ['cmaps', 'cmaps'],
  ['standard_fonts', 'standard_fonts'],
  ['wasm', 'wasm'],
  ['iccs', 'iccs'],
]) {
  cpSync(join(pdfjs, source), join(target, version, destination), { recursive: true });
}
```

Le dossier de service est configurable par `pdfjsBaseUrl` (défaut : `pdfjs/<version>/`).

## Configuration

### Providers de l'application

```ts
import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideUi, ThemeService, UI_FILE_GATEWAY } from '@crepuscule/ui';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideUi({
      fileRules: {
        image: { type: 'image', mimeTypes: ['image/jpeg'], extensions: ['.jpg'], maxSize: 10485760 },
      },
      labels: { common: { previous: 'Retour' } },
    }),
    { provide: UI_FILE_GATEWAY, useExisting: MyFileGatewayService },
    provideAppInitializer(ThemeService.initializeAppTheme()),
  ],
};
```

| Élément | Requis | Raison |
| --- | --- | --- |
| `provideUi()` | si personnalisation | `UI_CONFIG` et `UI_LABELS` ont des valeurs par défaut (français, chemins d'assets usuels) ; `provideUi()` est requis pour déclarer `fileRules` ou surcharger libellés et chemins |
| `provideHttpClient()` | si icônes `custom`, `ui-upload`, visionneuse… | `IconService` télécharge les icônes `custom` (le sprite passe par `<use>`, sans `HttpClient`) |
| `provideRouter()` | si `ui-button [link]`, `ui-breadcrumbs`, `ui-feature-card [link]` | liens routeur |
| `provideAppInitializer(ThemeService.initializeAppTheme())` | si thème clair / sombre | applique `data-theme` sur `<html>` au démarrage |
| `UI_FILE_GATEWAY` | si `ui-upload`, `ui-attachment` ou `ui-message-bubble` | accès aux fichiers du projet |
| `<ui-toast />` | si `ToastService` est utilisé | à placer **une fois** dans le gabarit racine |

| Option de `provideUi()` | Défaut | Rôle |
| --- | --- | --- |
| `iconBaseUrl` | `assets/icons` | dossier public du sprite et des icônes `custom/` |
| `iconSpriteFile` | `sprite.svg` | nom du sprite |
| `themeCookieName` | `theme` | cookie de préférence clair / sombre |
| `pdfjsBaseUrl` | `pdfjs/<version>/` | dossier public des fichiers pdf.js |
| `fileRules` | `{}` | règles d'upload indexées par profil (`[profiles]="['image']"`) |
| `labels` | français | surcharge partielle des libellés, section par section |

### `UI_FILE_GATEWAY`

Interface `UiFileGateway`, à implémenter par le projet (service HTTP vers son API) :

```ts
interface UiFileGateway {
  downloadFile(filename: string): Observable<Blob>;
  deleteUpload(id: string): Observable<void>;
  getFileUrl(filename: string): string;
  describeError(error: unknown, fallback: string): string;
}
```

Un service léger vaut mieux que de réutiliser un gros service applicatif (`useExisting` vers un service lourd gonfle le bundle initial).

### Utiliser un composant

```ts
import { Component } from '@angular/core';
import { ButtonComponent, InputComponent } from '@crepuscule/ui';

@Component({
  selector: 'app-login',
  imports: [ButtonComponent, InputComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {}
```

```html
<ui-input [label]="'E-mail'" [control]="form.controls.email" formControlName="email" />
<ui-button [label]="'Se connecter'" [loading]="busy()" (click)="submit()" />
```

Entrées et sorties de chaque composant : [`COMPONENTS.md`](./COMPONENTS.md).

## Refactorer un projet vers la librairie

Procédure à suivre (par un humain ou par Claude) pour remplacer la librairie de composants actuelle d'un projet par `@crepuscule/ui`.

### Étape 1 — Inventaire

1. Repérer la librairie / les composants UI actuellement utilisés (Angular Material, PrimeNG, composants maison…) : `rg -n "from '@angular/material|from 'primeng" src`, ou le dossier de composants partagés.
2. Lister les sélecteurs utilisés dans les gabarits : `rg -o "<(app|mat|p)-[a-z-]+" src -g '*.html' | sort | uniq -c | sort -rn`.
3. Distinguer :
   - **générique** (bouton, champ, dialogue, tableau, onglets, toast…) → à remplacer par la librairie ;
   - **métier** (liés aux données du projet) → **à conserver** dans le projet. Un composant métier peut s'appuyer sur ceux de la librairie, jamais l'inverse : la librairie n'importe rien du projet.

### Étape 2 — Table de correspondance

Établir pour chaque composant générique du projet son équivalent de [`COMPONENTS.md`](./COMPONENTS.md). Correspondances usuelles :

| Besoin | Composant de la librairie |
| --- | --- |
| Bouton, lien-bouton, bouton icône | `ui-button` |
| Champ texte, e-mail, mot de passe, suggestions | `ui-input` |
| Nombre | `ui-input-number` |
| Zone de texte | `ui-text-area` |
| Liste déroulante | `ui-select` ; menu d'actions : `ui-dropdown` |
| Date | `ui-calendar` |
| Case à cocher / radio / interrupteur | `ui-check-box` / `ui-choice-card` ou `ui-radio` / `ui-switch` |
| Groupe de boutons à choix | `ui-toggle-button` |
| Erreur de champ | `ui-field-error` (intégré aux champs via `[control]`) |
| Dialogue, confirmation | `ui-dialog`, `ui-confirm-dialog` |
| Onglets, accordéon, fil d'Ariane, étapes | `ui-tabs`, `ui-accordion`, `ui-breadcrumbs`, `ui-stepper` |
| Tableau (+ tri), tableau de données | `ui-table` + `uiTableHeaderCell` / `uiTableCell` / `uiTableSortHeader`, `ui-data-table` |
| Pagination, filtres de liste | `ui-pagination`, `ui-filter-bar` |
| Notification | `ToastService` + `<ui-toast />` |
| Infobulle, popover | directive `uiTooltip`, `ui-info-tooltip`, `ui-popover` |
| Carte, vide, spinner, badge, avatar, icône | `ui-bento-card`, `ui-empty-state`, `ui-spinner`, `ui-badge`, `ui-avatar`, `ui-icon` |
| Graphiques | `ui-donut-chart`, `ui-bar-chart`, `ui-split-bar` |
| Téléversement, pièce jointe, PDF | `ui-upload`, `ui-attachment`, `ui-document-viewer` |
| Thème clair / sombre | `ThemeService`, `ui-theme-toggle` |

Si un composant du projet n'a pas d'équivalent, ne pas forcer : le laisser tel quel et le signaler.

### Étape 3 — Remplacement, composant par composant

Procéder **un composant de la librairie à la fois** (par exemple tous les boutons, puis tous les champs), en compilant entre chaque :

1. Dans chaque composant du projet : remplacer l'import de l'ancien composant par la classe de la librairie dans `imports` (`ButtonComponent`…) ; importer depuis `'@crepuscule/ui'` uniquement.
2. Dans chaque gabarit : remplacer le sélecteur et adapter les entrées selon le tableau de [`COMPONENTS.md`](./COMPONENTS.md). Les entrées sont des signaux : `[label]="'Texte'"` pour un littéral.
3. Champs de formulaire : conserver `formControlName` / `[formControl]` (ce sont des `ControlValueAccessor`) et ajouter `[control]` pour afficher les erreurs. Supprimer les anciens blocs d'erreur maison.
4. Libellés et messages d'erreur : ne pas les recoder dans le gabarit ; les surcharger par `provideUi({ labels })`. Une erreur de validation propre au projet s'ajoute dans `labels.errors` (une clé par nom d'erreur).
5. Supprimer l'ancien composant et ses styles **seulement** quand plus aucun gabarit ne l'utilise (`rg` sur son sélecteur).
6. Tests : un test qui instancie un composant de la librairie fournit `provideHttpClient()` (icônes), `provideRouter([])` si lien routeur, `provideUi({ fileRules })` et une `UI_FILE_GATEWAY` factice pour l'upload / les pièces jointes.

### Étape 4 — Styles

1. Supprimer du projet les styles que `ui.css` fournit déjà : variables de couleur, classes `e-*`, `container`, `scrollbar-thin`, styles de boutons / champs / cases / interrupteurs.
2. Garder ce qui est propre au projet (police, surcharges de jetons) dans la feuille globale, **après** l'import de `ui.css`.
3. Remplacer les valeurs de couleur / rayon codées en dur par les jetons : `bg-(--background-light)`, `text-(--text-secondary)`, `rounded-(--round-s)`.

### Étape 5 — Vérification

- `ng build` (ou `npm run build`) sans erreur, puis les tests du projet.
- Contrôle visuel : comparer avec la vitrine (`cd packages/ui && npm start`, http://localhost:4300), qui montre chaque composant dans tous ses états.
- `rg "@angular/material|primeng"` (ou l'ancienne librairie) ne doit plus rien renvoyer, ni dans le code ni dans `package.json`.

## Pièges connus

| Symptôme | Cause et remède |
| --- | --- |
| Composants affichés sans style, classes absentes | `@source` manquant ou mal pointé dans la feuille CSS ; ou classes `e-*` absentes parce que `ui.css` n'est pas importé |
| `Cannot find module '@crepuscule/core'` ou export introuvable | `core` non construit : `npm run build -w @crepuscule/core` |
| `Cannot find module '@crepuscule/ui'` | `paths` manquant dans `tsconfig.json` |
| Upload : profil inconnu, tous les fichiers refusés | profil absent de `fileRules` dans `provideUi()` |
| `NullInjectorError: No provider for HttpClient` | `provideHttpClient()` absent (nécessaire à `IconService`) |
| `NullInjectorError: … UI_FILE_GATEWAY` | un composant d'upload / pièce jointe est utilisé sans passerelle de fichiers |
| Icônes invisibles | sprite non servi sous `iconBaseUrl`, ou nom absent du sprite (liste dans [`COMPONENTS.md`](./COMPONENTS.md#icônes)) |
| Visionneuse PDF vide / erreur de chargement | fichiers pdf.js non servis sous `pdfjsBaseUrl`, ou `pdfjs-dist` d'une autre version que celle du dossier |
| Aucun toast visible | `<ui-toast />` absent du gabarit racine |
| Erreurs de type dans `packages/ui/src` à la compilation | options `strict` / `noPropertyAccessFromIndexSignature` du `tsconfig` du projet cible plus faibles ou plus strictes que celles attendues |
| `NG0950` en boucle, seule la première carte d'un groupe s'affiche | un élément enfant lu par son parent avant d'avoir reçu ses entrées : il doit s'inscrire dans `ngOnInit`, pas dans son constructeur (voir les conventions de développement) |
| Thème sombre sans effet | `ThemeService.initializeAppTheme()` non branché, ou jetons `[data-theme='dark']` écrasés |

## Libellés

Tous les textes passent par le jeton `UI_LABELS` (`UI_LABELS_FR` par défaut). Les messages d'erreur de formulaire sont une table `errors` extensible : une clé par erreur de validation.

```ts
provideUi({ labels: { errors: { siret: (): string => 'Numéro SIRET invalide' } } });
```

La surcharge est partielle, section par section : seules les clés fournies remplacent le français. Sections : `common`, `navigation`, `calendar`, `carousel`, `pagination`, `filter`, `password`, `feedback`, `theme`, `upload`, `attachment`, `imageViewer`, `viewer`, `date`, `errors`, `fallbackError`. Pour une autre langue, fournir toutes les sections.

## Visionneuse PDF extensible

`ui-attachment` et `ui-document-viewer` acceptent un `DocumentViewerExtension` : gabarits `toolbar`, `actions`, `pageOverlay` (contexte : numéro de page et ratio), hauteur `scrollerHeight` et callbacks `opened` / `closed`. C'est le point d'entrée pour une couche métier (annotation, signature…) sans toucher à la librairie : le projet crée un composant métier qui construit l'extension et enveloppe `ui-attachment`.

## Développement de la librairie

```bash
npm run build           # librairie → dist/
npm start               # vitrine sur http://localhost:4300
npm run build:showcase  # vitrine → dist-showcase/
npm test                # specs librairie + vitrine (Karma, ChromeHeadless)
npm run pack:check      # contenu du paquet publié, sans publier
```

`packages/ui` est un workspace Angular (`angular.json` : projets `ui` et `showcase`). Les outils de build sont déclarés dans son `package.json` ; installer depuis la racine du dépôt (`npm install`).

Conventions à respecter pour modifier la librairie :

- Préfixes : composants `ui-*`, directives `uiX`. Standalone, `inject<T>()` (jamais l'injection par constructeur), état en signaux.
- Chaque composant a un `.css` et un `.spec.ts` ; types, interfaces, constantes dans des fichiers dédiés (`models/`, `constants/`), jamais en tête d'un service.
- Aucun import du code d'un projet consommateur : tout ce qui est métier passe par un jeton (`UI_CONFIG`, `UI_LABELS`, `UI_FILE_GATEWAY`) ou un point d'extension.
- Tout nouvel élément public s'exporte dans `src/public-api.ts` et se documente dans [`COMPONENTS.md`](./COMPONENTS.md).
- Ne jamais lire l'`input()` d'une **autre** instance pendant le rendu. Angular met à jour les vues l'une après l'autre : quand le premier élément est rendu, les entrées des éléments suivants ne sont pas encore renseignées. Lire un `input.required()` encore vide lève `NG0950` (« Input is required but no value is available yet ») et interrompt tout le cycle de rendu. Un élément ne s'inscrit donc auprès d'un parent (groupe, liste, registre) qu'à partir de `ngOnInit`, jamais dans son constructeur. Voir `ChoiceControlDirective` / `RadioGroupDirective`.
