# Catalogue des composants — @crepuscule/ui

Référence de tout ce que la librairie exporte : composants, directives, pipes, services, utilitaires, jetons de configuration et styles. Généré à partir des sources (`packages/ui/src/lib`) ; la vitrine (`npm start`, http://localhost:4300) montre chaque composant en situation.

## Conventions

- **Tout est standalone** : importer la classe dans `imports` du composant qui l’utilise.

  ```ts
  import { ButtonComponent, InputComponent } from '@crepuscule/ui';

  @Component({
    selector: 'app-login',
    imports: [ButtonComponent, InputComponent],
    templateUrl: './login.component.html',
  })
  export class LoginComponent {}
  ```

- **Préfixes** : composants `ui-*`, directives `uiX`. Aucun préfixe de projet.
- **Signaux** : toutes les entrées sont des `input()` / `model()` signal, toutes les sorties des `output()`. Les liaisons s’écrivent comme d’habitude (`[label]="'x'"`, `(edit)="…"`). Une liaison bidirectionnelle s’écrit `[(files)]`.
- **Formulaires** : les champs sont des `ControlValueAccessor` (classe de base `BaseFormControl<T>`). Les passer au moyen de `formControlName` ou `[formControl]` ; ajouter `[control]="form.controls.x"` pour qu’ils affichent leurs erreurs.
- **Libellés** : tous les textes internes (boutons, messages d’erreur, aria) viennent du jeton `UI_LABELS` (français par défaut) et se surchargent par `provideUi({ labels })`.
- **Tailles** : `SizeType` = `xxs | xs | s | m | l | xl | xxl`. **Couleurs** : `ColorType` (voir Types).
- **Icônes** : un nom du sprite (liste plus bas) ; `-solid` pour la variante pleine.
- **Jetons de style** : variables CSS (`--primary`, `--text-secondary`, `--round-s`…) utilisables dans Tailwind v4 avec la syntaxe `bg-(--background-light)`, `text-(--text-primary)`, `rounded-(--round-s)`.
- **Thème** : clair / sombre via l’attribut `data-theme` de `<html>`, géré par `ThemeService`.

## Composants
## Actions et navigation

### `<ui-button>`

Import : `ButtonComponent`. Bouton principal. Rend un `<button>` ou, avec `link`, un lien routeur. Gère l’icône, l’état de chargement, l’infobulle, la copie dans le presse-papiers (`copyText`) et le style « suivant » (`next`).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `label` | `string` | `''` |
| `loading` | `boolean` | `false` |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` |
| `color` | `ButtonColorType` | `'primary'` |
| `next` | `boolean` | `false` |
| `size` | `ButtonSizeType` | `'s'` |
| `icon` | `IconType \| undefined` | aucun |
| `iconOnly` | `boolean` | `false` |
| `rounded` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |
| `tooltip` | `string \| undefined` | aucun |
| `tooltipPosition` | `Position` | `'bottom'` |
| `tooltipDelay` | `number` | `200` |
| `copyText` | `string \| undefined` | aucun |
| `ariaLabel` | `string \| undefined` | `undefined` |
| `ariaExpanded` | `boolean \| undefined` | `undefined` |
| `ariaPressed` | `boolean \| undefined` | `undefined` |
| `ariaHasPopup` | `string \| undefined` | `undefined` |
| `slide` | `ButtonSlideType` | `false` |
| `link` | `ButtonLink \| undefined` | aucun |
| `queryParams` | `Params \| undefined` | aucun |

- Sans `link`, c’est un `<button>` (`type` = `button` par défaut). Avec `link`, c’est un lien routeur : `Router` doit être fourni.

- `color` n’accepte pas `accent` (réservé au style `next`).

- `iconOnly` impose un `ariaLabel`.

### `<ui-dropdown>`

Import : `DropdownComponent`. Menu d’actions déroulant. Sert de menu contextuel (icône seule, `compact`) ou de sélecteur simple (`selectedValue`). Accessible : `role="menu"` / `menuitem`, focus sur le premier élément à l’ouverture (`↑` ouvre sur le dernier), `↑` `↓` `Home` `End` entre les éléments actifs, `Échap`, `Tab` et la sélection ferment en rendant le focus au bouton. Les écouteurs de clic extérieur, défilement et redimensionnement ne sont posés que menu ouvert.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `placeholder` | `string` | `''` |
| `options` | `DropdownOption[]` | `[]` |
| `disabled` | `boolean` | `false` |
| `selectedValue` | `string \| number \| null` | `null` |
| `compact` | `boolean` | `false` |
| `triggerIcon` | `string` | `'more-vertical'` |
| `round` | `boolean` | `false` |
| `ariaLabel` | `string \| undefined` | `undefined` |

| Sortie | Valeur émise |
| --- | --- |
| `(optionSelected)` | `DropdownOption` |
| `(toggled)` | `boolean` |

### `<ui-popover>`

Import : `PopoverComponent`. Bulle d’information ouverte au clic ou au survol (sur écran sans survol, tablette et mobile, le mode `hover` bascule au clic ; fermeture par clic à l’extérieur). Le déclencheur est projeté avec l’attribut `popover-trigger`, le reste est le contenu.

- Le déclencheur projeté doit contenir un élément focalisable (bouton) : il reçoit `aria-expanded` / `aria-controls` (mode `click`) ou `aria-describedby` (mode `hover`, bulle en `role="tooltip"`). En mode `hover`, la bulle s’ouvre aussi au focus clavier. `Échap` ferme et rend le focus au déclencheur ; un clic dans un autre popover ferme celui-ci.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | aucun |
| `text` | `string` | aucun |
| `position` | `Position` | `'bottom'` |
| `trigger` | `'click' \| 'hover'` | `'click'` |
| `align` | `PopoverAlign` | `'start'` |
| `overlay` | `boolean` | `false` |

- `align` : `'start'` aligne la bulle sur le bord gauche (ou haut) du déclencheur, `'end'` sur le bord droit (ou bas), pour une bulle ouverte près d’un bord droit ou bas.
- `overlay` : la bulle passe dans la couche supérieure du navigateur (Popover API, `popover="manual"`) en `position: fixed`, calculée par `popoverPlacement()` à partir du déclencheur. Elle n’est plus rognée par un parent en `overflow: hidden` ou transformé, bascule du côté opposé si la place manque, garde 8 px de marge avec la fenêtre (`POPOVER_VIEWPORT_MARGIN`) et défile au-delà de la hauteur disponible. Repositionnée au défilement et au redimensionnement. À utiliser pour une bulle posée dans un cadre de taille réduite (carte, vue 3D, panneau).

Contenu projeté : `[popover-trigger]`, contenu par défaut.

Contenu : `<div popover-trigger>…</div>` pour le déclencheur, le reste du contenu forme le corps.

### `<ui-tabs>`

Import : `TabsComponent`. Barre d’onglets. Le contenu de l’onglet actif est projeté par le parent (`activeTabId` + `tabChange`). `Tab.icon` est un nom du sprite (rendu par `ui-icon`).

Accessibilité : motif ARIA « onglets » : `role="tablist"`, chaque bouton `role="tab"` avec `aria-selected` et `aria-controls`, contenu projeté dans un `role="tabpanel"` nommé par l’onglet actif. Tabulation itinérante (un seul arrêt `Tab`, sur l’onglet actif ou le premier actif) ; `←` `→` `Home` `End` changent d’onglet en sautant les onglets désactivés.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `tabs` | `Tab[]` | **requis** |
| `activeTabId` | `string` | aucun |

| Sortie | Valeur émise |
| --- | --- |
| `(tabChange)` | `string` |

Contenu projeté : contenu par défaut.

### `<ui-breadcrumbs>`

Import : `BreadcrumbsComponent`. Fil d’Ariane. Les éléments avec `url` sont des liens routeur.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `items` | `Breadcrumb[]` | **requis** |
| `showHome` | `boolean` | `true` |

### `<ui-pagination>`

Import : `PaginationComponent`. Pagination avec sélecteur de taille de page, alimentée par un `PaginationMeta` de `@crepuscule/core`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `meta` | `PaginationMeta \| null` | `null` |
| `disabled` | `boolean` | `false` |
| `showPageSize` | `boolean` | `true` |
| `onlyButtons` | `boolean` | `false` |
| `compact` | `boolean` | `false` |
| `pageSizeOptions` | `number[]` | `[10, 25, 50, 100]` |
| `currentPageSize` | `number` | `10` |

| Sortie | Valeur émise |
| --- | --- |
| `(pageChange)` | `number` |
| `(pageSizeChange)` | `number` |

### `<ui-stepper>`

Import : `StepperComponent`. Parcours en étapes (horizontal ou vertical). Le contenu de l’étape courante est projeté ; `nextAction` permet de fournir son propre bouton « suivant ».

| Entrée | Type | Défaut |
| --- | --- | --- |
| `steps` | `Step[]` | **requis** |
| `orientation` | `StepperOrientation` | `'horizontal'` |
| `linear` | `boolean` | `true` |
| `activeIndex` | `number \| undefined` | `undefined` |
| `busy` | `boolean` | `false` |
| `nextAction` | `TemplateRef<unknown> \| null` | `null` |

| Sortie | Valeur émise |
| --- | --- |
| `(stepChange)` | `{ step: Step; index: number; }` |
| `(invalidNext)` | — |

Contenu projeté : contenu par défaut.

Contenu projeté : corps de l’étape courante.

### `<ui-theme-toggle>`

Import : `ThemeToggleComponent`. Bouton clair / sombre. Utilise `ThemeService`, sans entrée.

## Champs de formulaire

### `<ui-input>`

Import : `InputComponent`. Champ texte avec libellé flottant, suggestions (`options` ou `optionsLoader` asynchrone), formatage / analyse de la valeur et affichage des erreurs du `control`. En `autocomplete`, combobox ARIA : `↑` `↓` parcourent les suggestions (`aria-activedescendant`), `Entrée` choisit, `Échap` ferme sans fermer un dialog parent.

Accessibilité : le libellé est relié au champ (`for`), y compris en `autocomplete` ; en `search`, sans libellé visible, `label` devient l’`aria-label`. Invalide et touché, le champ porte `aria-invalid="true"` et `aria-describedby` vers son erreur (ou vers la liste des règles du mot de passe, dont chaque état est lu « respectée » / « non respectée »). Le bouton œil est libellé `labels.password.show` et expose `aria-pressed`.

Formulaire : `ControlValueAccessor` (valeur `string`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `id` | `string \| undefined` | généré (`ui-input-N`) |
| `label` | `string` | **requis** |
| `tooltip` | `string \| undefined` | aucun |
| `type` | `string` | `'text'` |
| `placeholder` | `string` | `''` |
| `autocomplete` | `string \| null` | `null` (attribut HTML `autocomplete`, ex. `'username webauthn'`) |
| `required` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |
| `darkTheme` | `boolean` | `false` |
| `control` | `AbstractControl \| null` | `null` |
| `options` | `string[]` | `[]` |
| `optionsLoader` | `OptionLoaderFn \| null` | `null` |
| `optionDescription` | `OptionDescriptionFn \| null` | `null` |
| `searchPlaceholder` | `string` | libellé `labels.common.searchPlaceholder` |
| `formatter` | `ValueTransformFn \| null` | `null` |
| `parser` | `ValueTransformFn \| null` | `null` |

- Passer `[control]` pour afficher les erreurs du champ (`ui-field-error` intégré) et pour l’état requis / invalide.

- Fonctionne avec `formControlName` / `[formControl]` (ControlValueAccessor).

### `<ui-input-number>`

Import : `InputNumberComponent`. Champ numérique avec boutons +/-, bornes, pas et décimales. Libellé relié, `aria-invalid` et `aria-describedby` vers l’erreur comme `ui-input`.

Formulaire : `ControlValueAccessor` (valeur `number`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `id` | `string \| undefined` | généré (`ui-input-number-N`) |
| `label` | `string` | **requis** |
| `tooltip` | `string \| undefined` | aucun |
| `placeholder` | `string` | `''` |
| `required` | `boolean` | `false` |
| `min` | `number` | `0` |
| `max` | `number` | `999` |
| `step` | `number` | `1` |
| `decimals` | `number` | `-1` |
| `disabled` | `boolean` | `false` |
| `control` | `AbstractControl \| null` | `null` |

### `<ui-text-area>`

Import : `TextAreaComponent`. Zone de texte multiligne avec compteur (`maxLength`) et hauteur automatique (`autoResize` : `field-sizing: content`, bornée par la hauteur minimale et `max-height: 60vh` ; mesure en JavaScript après rendu seulement si le navigateur ne connaît pas `field-sizing`). Libellé relié, `aria-invalid` et `aria-describedby` vers l’erreur comme `ui-input`.

Formulaire : `ControlValueAccessor` (valeur `string`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `id` | `string \| undefined` | généré (`ui-text-area-N`) |
| `label` | `string` | **requis** |
| `tooltip` | `string \| undefined` | aucun |
| `placeholder` | `string` | `''` |
| `required` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |
| `darkTheme` | `boolean` | `false` |
| `control` | `AbstractControl \| null` | `null` |
| `rows` | `number` | `4` |
| `maxLength` | `number \| undefined` | aucun |
| `autoResize` | `boolean` | `false` |

### `<ui-select>`

Import : `SelectComponent`. Liste déroulante de chaînes, avec recherche optionnelle (`searchable`). Clavier : `↓` `↑` `Entrée` `Espace` ouvrent sur l’option choisie, `↑` `↓` `Home` `End` déplacent l’option active (`aria-activedescendant`, le focus reste sur le bouton ou la recherche), `Entrée` choisit, `Échap` et `Tab` ferment.

Formulaire : `ControlValueAccessor` (valeur `string \| null`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `label` | `string` | **requis** |
| `hideLabel` | `boolean` | `false` |
| `tooltip` | `string \| undefined` | aucun |
| `options` | `string[]` | `[]` |
| `control` | `AbstractControl \| null` | `null` |
| `required` | `boolean` | `false` |
| `id` | `string \| undefined` | généré (`ui-select-N`) |
| `placeholder` | `string` | `''` |
| `darkTheme` | `boolean` | `false` |
| `searchable` | `boolean` | `false` |
| `searchPlaceholder` | `string` | libellé `labels.common.searchPlaceholder` |

- Passer `[control]` pour afficher les erreurs du champ : le bouton porte alors `aria-invalid` et `aria-describedby` vers l’erreur.

### `<ui-calendar>`

Import : `CalendarComponent`. Champ date avec masque de saisie et calendrier déroulant. Valeur : chaîne de date. Implémente aussi `Validator` (dates hors bornes invalides).

Formulaire : `ControlValueAccessor` (valeur `string`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `id` | `string \| undefined` | généré (`ui-calendar-N`) |
| `label` | `string` | `''` |
| `placeholder` | `string` | `CALENDAR_INPUT_PLACEHOLDER` |
| `required` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |
| `control` | `AbstractControl \| null` | `null` |
| `minDate` | `Date \| null` | `null` |
| `maxDate` | `Date \| null` | `null` |

- Passer `[control]` pour afficher les erreurs (reliées par `aria-describedby`) ; `minDate` / `maxDate` bornent la saisie. Sans `label`, le `placeholder` sert d’`aria-label`.

### `<ui-check-box>`

Import : `CheckBoxComponent`. Case à cocher (état indéterminé possible). Le contenu projeté complète le libellé.

Accessibilité : `role="checkbox"` avec un identifiant unique, nommée par son libellé et le contenu projeté (`aria-labelledby`), décrite par `description` (`aria-describedby`). Un seul arrêt `Tab` ; `Espace` coche sans faire défiler la page ; un clic sur le libellé coche aussi. `indeterminate` donne `aria-checked="mixed"` et l’icône `minus`. Désactivée (entrée `disabled` ou `FormControl` désactivé) : hors de l’ordre de tabulation, aucune bascule. Sans libellé visible, passer `ariaLabel`.

Formulaire : `ControlValueAccessor` (valeur `boolean`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `label` | `string` | `''` |
| `description` | `string \| undefined` | aucun |
| `ariaLabel` | `string \| undefined` | aucun |
| `checked` | `boolean \| undefined` | aucun |
| `indeterminate` | `boolean` | `false` |
| `required` | `boolean` | `false` |
| `invalid` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |
| `darkTheme` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(checkedChange)` | `boolean` |

Contenu projeté : contenu par défaut.

### `<ui-radio>`

Import : `RadioComponent`. Pastille radio seule (apparence), à piloter par le parent. Pour un groupe complet, préférer `ui-choice-card` dans un `uiRadioGroup`. Avec `decorative`, la pastille n’est qu’un indicateur (`aria-hidden`, non focalisable) : à utiliser quand l’élément parent porte déjà le rôle `radio`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `checked` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |
| `decorative` | `boolean` | `false` |

### `<ui-switch>`

Import : `SwitchComponent`. Interrupteur on/off. Pas d’entrée de libellé : le nommer via `ariaLabelledby`.

Formulaire : `ControlValueAccessor` (valeur `boolean`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `ariaLabelledby` | `string \| undefined` | aucun |

### `<ui-toggle-button>`

Import : `ToggleButtonComponent`. Groupe de boutons à choix unique, en pastilles (`pill`) ou segments (`segmented`). Sélecteur segmenté accessible : `uiRadioGroup` (`role="radiogroup"`, nommé par `ariaLabel`) et options `role="radio"` / `aria-checked`, un seul arrêt `Tab`, flèches pour choisir. La désactivation par le `FormControl` est respectée. La forme (`variant`) et les couleurs (`tone`) sont indépendantes : `primary` pose le fond `--primary-light`, `neutral` le fond `--background`. Sans `tone`, chaque variante garde son ton par défaut (`pill` → `primary`, `segmented` → `neutral`).

Formulaire : `ControlValueAccessor` (valeur `string \| number \| boolean \| null`), utilisable avec `formControlName`, `[formControl]` ou `ngModel`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `options` | `ToggleOption[]` | **requis** |
| `disabled` | `boolean` | `false` |
| `ariaLabel` | `string \| undefined` | aucun (à renseigner) |
| `variant` | `ToggleButtonVariant` | `TOGGLE_BUTTON_DEFAULT_VARIANT` |
| `tone` | `ToggleButtonTone \| undefined` | ton par défaut de la variante |

| Sortie | Valeur émise |
| --- | --- |
| `(selectionChange)` | `string \| number \| boolean` |

### `<ui-choice-card>`

Import : `ChoiceCardComponent`. Carte cliquable à choix unique (`radio`), multiple (`checkbox`) ou simple bouton, avec icône ou image.

Accessibilité : la carte est elle-même le contrôle (`uiChoiceControl`) : `role` `radio`, `checkbox` ou `button`, `aria-checked`, `aria-disabled`, focalisable et activable par `Espace` / `Entrée`. Les indicateurs (pastille, case, chevron) sont décoratifs ; le bouton d’information reste à côté du contrôle, jamais dedans. Pour un groupe de cartes `radio`, entourer les cartes d’un `uiRadioGroup` nommé : un seul arrêt `Tab`, flèches pour choisir.

```html
<div class="flex gap-4" uiRadioGroup aria-label="Type de demandeur">
  <ui-choice-card [label]="'Un particulier'" [value]="'individual'" [checked]="type() === 'individual'" (selected)="select($event)" />
  <ui-choice-card [label]="'Une personne morale'" [value]="'company'" [checked]="type() === 'company'" (selected)="select($event)" />
</div>
```

| Entrée | Type | Défaut |
| --- | --- | --- |
| `label` | `string` | **requis** |
| `description` | `string` | `''` |
| `checked` | `boolean` | `false` |
| `disabled` | `boolean` | `false` |
| `value` | `string` | **requis** |
| `size` | `SizeType` | `'m'` |
| `type` | `ChoiceCardType` | `'radio'` |
| `infoText` | `string \| undefined` | `undefined` |
| `icon` | `IconType \| undefined` | `undefined` |
| `image` | `string \| undefined` | `undefined` |

| Sortie | Valeur émise |
| --- | --- |
| `(selected)` | `string` |

### `<ui-range-slider>`

Import : `RangeSliderComponent`. Curseur à crans nommés. La valeur est l’index du cran (`model`, liaison bidirectionnelle `[(value)]`).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `labels` | `string[]` | **requis** |
| `caption` | `string` | `''` |
| `ariaLabel` | `string` | `''` |
| `[(value)]` | `number` | `0` |

### `<ui-pin>`

Import : `PinComponent`. Saisie d’un code à 6 cases séparées (code de vérification). Valeur : chaîne.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `id` | `string` | `'pin-input'` |
| `theme` | `'light' \| 'dark'` | `'light'` |

### `<ui-field-error>`

Import : `FieldErrorComponent`. Affiche le message d’erreur d’un `AbstractControl` (touché et invalide). Les messages viennent de `UI_LABELS.errors`. Le message porte `role="alert"` (lu à son apparition) et l’`id` reçu, à référencer par l’`aria-describedby` du champ.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `control` | `AbstractControl \| null` | `null` |
| `customMessage` | `string \| null` | `null` |
| `id` | `string \| undefined` | aucun |

## Fichiers et documents

### `<ui-upload>`

Import : `UploadComponent`. Téléversement complet : zone de dépôt, validation par profil, progression, liste des fichiers, suppression. Nécessite `UI_FILE_GATEWAY` et des `fileRules`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `profiles` | `readonly string[]` | **requis** |
| `uploader` | `FileUploader \| null` | `null` |
| `deferred` | `boolean` | `false` |
| `maxCount` | `number \| null` | `null` |
| `variant` | `FileDropzoneVariant` | `'zone'` |
| `label` | `string` | libellé `labels.upload.browse` |
| `hint` | `string` | `''` |
| `emptyLabel` | `string` | `''` |
| `buttonColor` | `ButtonColorType` | `'secondary-dark'` |
| `disabled` | `boolean` | `false` |
| `gallery` | `boolean` | `false` |
| `itemTemplate` | `TemplateRef<UploadItemContext> \| null` | `null` |
| `[(files)]` | `UploadedFile[]` | `[]` |

- Chaque profil de `profiles` doit exister dans `fileRules` de `provideUi()`.

- `uploader` fournit l’envoi : fonction `FileUploader` (voir Types) ; avec `deferred`, les fichiers sont gardés pour un envoi ultérieur.

- `[(files)]` est la liste des fichiers téléversés.

### `<ui-file-dropzone>`

Import : `FileDropzoneComponent`. Zone de sélection / dépôt de fichiers qui valide par profil et émet les fichiers valides, sans les envoyer.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `profiles` | `readonly string[]` | **requis** |
| `variant` | `FileDropzoneVariant` | `'zone'` |
| `label` | `string` | libellé `labels.upload.browse` |
| `hint` | `string` | `''` |
| `buttonColor` | `ButtonColorType` | `'secondary-dark'` |
| `disabled` | `boolean` | `false` |
| `loading` | `boolean` | `false` |
| `multiple` | `boolean` | `false` |
| `progress` | `UploadProgress \| null` | `null` |

| Sortie | Valeur émise |
| --- | --- |
| `(filesSelected)` | `File[]` |

- Variantes : `zone`, `compact`, `button`, `icon`, `hidden` (zone de dépôt invisible).

### `<ui-attachment>`

Import : `AttachmentComponent`. Pièce jointe : ligne, vignette ou lien en ligne, avec aperçu image / PDF, téléchargement et suppression. Générique sur le type de fichier (`T`).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `file` | `T` | **requis** |
| `variant` | `AttachmentVariant` | `'row'` |
| `disabled` | `boolean` | `false` |
| `removable` | `boolean` | `true` |
| `downloadable` | `boolean` | `false` |
| `cover` | `boolean` | `false` |
| `priority` | `boolean` | `false` |
| `iconOverrides` | `AttachmentIconOverrides` | `{}` |
| `previewLoader` | `FilePreviewLoader<T> \| null` | `null` |
| `siblings` | `readonly T[]` | `[]` |
| `viewerExtension` | `DocumentViewerExtension \| null` | `null` |

| Sortie | Valeur émise |
| --- | --- |
| `(remove)` | — |
| `(download)` | — |

Contenu projeté : contenu par défaut.

- `previewLoader` charge le Blob de l’aperçu ; sans lui, l’URL vient de `UI_FILE_GATEWAY.getFileUrl`.

- Pour une image, l’action « Détails » ouvre `<ui-image-viewer>` (sans `<ui-dialog>`). `siblings` est la liste des fichiers du groupe (le fichier courant inclus) : les chevrons parcourent ses images. Chaque image n’est téléchargée qu’une fois tant que le viewer reste ouvert, et ses voisines immédiates sont préchargées ; les URL blob sont libérées à la fermeture.

- `viewerExtension` branche une couche métier (annotation, signature…) dans la visionneuse PDF.

- `iconOverrides` remplace l’icône d’un type de fichier (`{ pdf: 'pdf-solid' }`) ; les types absents gardent `ATTACHMENT_ICON_BY_KIND`.

### `<ui-image-viewer>`

Import : `ImageViewerComponent`. Image agrandie sur fond sombre et flouté (comme `<ui-dialog>`), taille maximale bornée, chevrons aux extrémités de l’écran et bandeau de détails en bas de l’image. Se rattache au `body` et se comporte en overlay empilable comme `<ui-dialog>` (défilement bloqué, focus pris, piégé puis rendu), y compris ouvert depuis un dialog. Clavier : `Échap`, `←`, `→`. Tactile : balayage horizontal pour changer d’image, pincement conservé. Au changement d’image (`index` + `url`), les deux images défilent côte à côte comme un carrousel (l’ancienne sort entièrement d’un côté, la nouvelle entre de l’autre, sans fondu ni superposition) ; si la nouvelle `url` arrive après un chargement, seule la nouvelle glisse. Un chevron désactivé absorbe le clic sans fermer le viewer. Sous `sm`, les chevrons passent en bas de l’écran. `(closed)` est émis après l’animation de fermeture : le parent retire alors le viewer.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `file` | `AttachmentSource` (nom, `alt`, taille, date) | **requis** |
| `url` | `string \| undefined` | `undefined` |
| `loading` | `boolean` | `false` |
| `iconName` | `string` | `'file'` |
| `index` | `number` | `0` |
| `count` | `number` | `1` |

| Sortie | Valeur émise |
| --- | --- |
| `(closed)` | — |
| `(navigate)` | `number` : index de l’image demandée (chevrons, `←`, `→`), jamais hors de `[0, count - 1]` |

### `<ui-document-viewer>`

Import : `DocumentViewerComponent`. Visionneuse PDF (pdf.js), défilement, zoom, impression. Extensible par `DocumentViewerExtension`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `filename` | `string` | **requis** |
| `loader` | `FileBlobLoader \| null` | `null` |
| `extension` | `DocumentViewerExtension \| null` | `null` |

- Dépend de `pdfjs-dist` et des fichiers pdf.js servis sous `pdfjsBaseUrl` (voir README).

### `<ui-document-page>`

Import : `DocumentPageComponent`. Page rendue d’un document PDF. Composant interne de la visionneuse, exposé pour les cas avancés.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `page` | `PDFPageProxy` | **requis** |
| `fitWidth` | `number` | **requis** |
| `zoom` | `number` | **requis** |
| `overlay` | `TemplateRef<DocumentPageOverlayContext> \| null` | `null` |

### `<ui-message-bubble>`

Import : `MessageBubbleComponent`. Bulle de message de messagerie avec avatar, date et pièce jointe éventuelle.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `firstName` | `string` | `''` |
| `content` | `string` | `''` |
| `createdAt` | `Date \| string \| null` | `null` |
| `file` | `MessageBubbleFile \| undefined` | aucun |
| `isOwner` | `boolean` | `false` |

## Filtres de liste

### `<ui-filter-bar>`

Import : `FilterBarComponent`. Barre de filtres complète pilotée par un `FilterForm` et une liste de `FilterDef` (recherche, choix unique, choix multiple) : déclencheurs, panneaux et pastilles actives.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `form` | `FilterForm<K>` | **requis** |
| `filters` | `ReadonlyArray<FilterDef<K>>` | **requis** |

- Voir `FilterForm`, `FilterDef` dans la section Types et les fonctions `filter*` dans Utilitaires.

### `<ui-filter-search-card>`

Import : `FilterSearchCardComponent`. Carte de champs de recherche texte d’un filtre.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `form` | `FilterForm<K>` | **requis** |
| `fields` | `ReadonlyArray<SearchFilterDef<K>>` | **requis** |
| `clearable` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(cleared)` | — |

### `<ui-filter-choice-card>`

Import : `FilterChoiceCardComponent`. Carte de choix unique d’un filtre. Groupe de radios accessible (`uiRadioGroup`) : un seul arrêt `Tab`, flèches pour changer d’option.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | **requis** |
| `options` | `FilterOption[]` | **requis** |
| `value` | `string` | `FILTER_ALL` |

| Sortie | Valeur émise |
| --- | --- |
| `(selected)` | `string` |
| `(cleared)` | — |

Contenu projeté : contenu par défaut.

### `<ui-filter-check-card>`

Import : `FilterCheckCardComponent`. Carte de choix multiples d’un filtre.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | **requis** |
| `options` | `FilterOption[]` | **requis** |
| `values` | `string[]` | `[]` |

| Sortie | Valeur émise |
| --- | --- |
| `(toggled)` | `string` |
| `(cleared)` | — |

### `<ui-filter-card>`

Import : `FilterCardComponent`. Cadre commun des cartes de filtre (titre, bouton d’effacement).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | **requis** |
| `clearLabel` | `string` | libellé `labels.common.clear` |
| `clearable` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(cleared)` | — |

Contenu projeté : contenu par défaut.

### `<ui-filter-panel>`

Import : `FilterPanelComponent`. Panneau flottant ancré à un `DOMRect` (le bouton déclencheur).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `anchor` | `DOMRect` | **requis** |
| `label` | `string` | `''` |

| Sortie | Valeur émise |
| --- | --- |
| `(closed)` | — |

Contenu projeté : contenu par défaut.

### `<ui-filter-chips>`

Import : `FilterChipsComponent`. Pastilles des filtres actifs, avec suppression individuelle et réinitialisation globale.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `chips` | `FilterChip[]` | `[]` |

| Sortie | Valeur émise |
| --- | --- |
| `(removed)` | `string` |
| `(resetAll)` | — |

## Tableaux

### `<ui-table>`

Import : `TableComponent`. Tableau stylé. Les lignes sont projetées avec `<tr table-header>` et `<tr table-body>` ; le tri se gère avec `th[uiTableSortHeader]`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `sort` | `TableSort \| null` | `null` |

| Sortie | Valeur émise |
| --- | --- |
| `(sortChange)` | `TableSort \| null` |

Contenu projeté : `[table-header]`, `[table-body]`.

Exemple :

```html
<ui-table [sort]="sort()" (sortChange)="onSort($event)">
  <tr table-header>
    <th uiTableHeaderCell>Nom</th>
    <th uiTableHeaderCell [uiTableSortHeader]="'date'">Date</th>
    <th uiTableHeaderCell [align]="'end'">Actions</th>
  </tr>
  @for (row of rows(); track row.id) {
    <tr table-body>
      <td uiTableCell>{{ row.name }}</td>
      <td uiTableCell>{{ row.date | shortDate }}</td>
      <td uiTableCell [align]="'end'">…</td>
    </tr>
  }
</ui-table>
```

- Les cellules utilisent les directives `uiTableHeaderCell` et `uiTableCell` (entrée `align` : `start` | `center` | `end`).

### `th[uiTableSortHeader]`

Import : `TableSortHeaderComponent`. En-tête de colonne triable (à poser sur un `<th uiTableHeaderCell>` dans `ui-table`). L’entrée est la clé de tri.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `uiTableSortHeader` | `string` | **requis** |

Contenu projeté : contenu par défaut.

- Doit être dans un `ui-table` : le composant lit son tri courant.

### `<ui-data-table>`

Import : `DataTableComponent`. Tableau de données autonome à partir de colonnes déclaratives (tri, filtre, pagination, sélection, export).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `data` | `T[]` | **requis** |
| `columns` | `DataTableColumn<T>[]` | **requis** |
| `config` | `DataTableConfig` | aucun |
| `trackBy` | `DataTableTrackBy<T>` (`(row: T) => unknown`) | identité de l’objet |

- Les exports passent par `ExportService.exportToCSV` / `exportToExcel`.
- Passer `trackBy` (par ex. `(row) => row.id`) pour que le rechargement des données conserve le DOM des lignes.
- Valeurs et classes des cellules sont calculées une fois par changement de données (`computed`), la sélection est un `Set` (`selectedSet`).
- Les en-têtes triables portent `aria-sort` (`ascending`, `descending`, `none`) ; le bouton de tri est libellé `labels.common.sortBy(colonne)`.

## Conteneurs et mise en page

### `<ui-bento-card>`

Import : `BentoCardComponent`. Carte « bento » : titre, menu d’options, bouton d’action et contenu projeté.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | aucun |
| `size` | `BentoCardSize` | `'l'` |
| `options` | `DropdownOption[]` | `[]` |
| `button` | `BentoCardButton \| null` | `null` |
| `inset` | `boolean` | `false` |
| `table` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(optionSelected)` | `DropdownOption` |
| `(buttonClicked)` | — |

Contenu projeté : contenu par défaut.

### `<ui-dialog>`

Import : `DialogComponent`. Boîte de dialogue modale. Contenu par défaut = corps ; `[slot=actions]` = pied de page. À afficher avec `@if`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | `''` |
| `size` | `DialogSize` | `'m'` |
| `showCloseButton` | `boolean` | `true` |
| `closeOnBackdrop` | `boolean` | `true` |
| `showActions` | `boolean` | `false` |
| `fullHeight` | `boolean` | `false` |
| `bordered` | `boolean` | `false` |
| `fullscreenOnMobile` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(closed)` | — |

Contenu projeté : contenu par défaut, `[slot=actions]`.

- Visible dès sa création : l’afficher dans un `@if (open())` et repasser le drapeau à faux sur `(closed)` (émis après l’animation de fermeture).
- Overlays empilables (`OverlayService`, partagé avec `<ui-image-viewer>`) : le défilement du `body` reste bloqué jusqu’à la fermeture du dernier overlay puis retrouve sa valeur d’origine ; le focus passe sur la fenêtre à l’ouverture, reste piégé dedans (`Tab`) et revient au déclencheur à la fermeture ; `Échap` ne ferme que l’overlay du dessus.

Utiliser `<div slot="actions">…</div>` avec `[showActions]="true"` pour le pied de page.

### `<ui-confirm-dialog>`

Import : `ConfirmDialogComponent`. Dialogue de confirmation modale avec boutons Non / Oui (libellés `common.no` / `common.yes`), mode suppression (`delete`) et contenu projeté sous le message. `role="alertdialog"` nommé par le titre et décrit par le message ; overlay empilable comme `<ui-dialog>` (rattaché au `body`, défilement bloqué, focus pris, piégé puis rendu, `Échap` = Non).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | **requis** |
| `message` | `string` | **requis** |
| `delete` | `boolean` | `false` |
| `confirmDisabled` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(confirm)` | — |

Contenu projeté : contenu par défaut.

- Visible dès sa création. « Non » le masque sans émettre de sortie ; « Oui » émet `(confirm)` (le composant se masque ensuite). Le créer dans un `@if` et le détruire côté parent après `(confirm)` pour pouvoir le rouvrir.

### `<ui-accordion>`

Import : `AccordionComponent`. Panneaux repliables. Le contenu textuel vient de `AccordionItem.content`, le contenu projeté s’ajoute.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `items` | `AccordionItem[]` | **requis** |
| `multiple` | `boolean` | `false` |
| `staggered` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(itemToggle)` | `{ id: string; expanded: boolean; }` |

Contenu projeté : contenu par défaut.

### `<ui-empty-state>`

Import : `EmptyStateComponent`. État vide : icône, titre, description et bouton d’action optionnel.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | libellé `labels.common.noData` |
| `description` | `string` | libellé `labels.common.emptyDescription` |
| `icon` | `string` | `'search'` |
| `buttonText` | `string` | **requis** |
| `buttonNext` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(buttonClick)` | — |

Contenu projeté : contenu par défaut.

### `<ui-speech-bubble>`

Import : `SpeechBubbleComponent`. Bulle de dialogue avec queue positionnable. Contenu projeté. Se décale horizontalement pour rester à `SPEECH_BUBBLE_VIEWPORT_MARGIN` (16 px) des bords de l’écran (mesure au rendu, au redimensionnement de la fenêtre et de la bulle) ; la queue est décalée en sens inverse pour continuer à pointer vers sa cible (calcul pur : `speechBubbleShift()`).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `position` | `SpeechBubblePosition` | `'below'` |
| `tailAlign` | `SpeechBubbleTailAlign` | `'end'` |

Contenu projeté : contenu par défaut.

### `<ui-slide-track>`

Import : `SlideTrackComponent`. Piste qui fait coulisser ses enfants selon un index. Contenu projeté.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `index` | `number` | **requis** |

Contenu projeté : contenu par défaut.

### `<ui-carousel>`

Import : `CarouselComponent`. Carrousel de diapositives (empilé, horizontal ou vertical), lecture automatique.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `slides` | `CarouselSlide[]` | **requis** |
| `label` | `string` | libellé `labels.carousel.label` |
| `autoplayDelay` | `number` | `CAROUSEL_AUTOPLAY_DELAY_MS` |
| `orientation` | `CarouselOrientation` | `'vertical'` |
| `priority` | `boolean` | `false` |
| `displayMode` | `CarouselDisplayMode` | `'stack'` |
| `showPlayPause` | `boolean` | `true` |

## Cartes et données

### `<ui-recap-card>`

Import : `RecapCardComponent`. Carte récapitulative : liste libellé / valeur avec bouton de modification.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | **requis** |
| `icon` | `string` | **requis** |
| `items` | `RecapItem[]` | **requis** |
| `wide` | `boolean` | `false` |
| `editable` | `boolean` | `false` |

| Sortie | Valeur émise |
| --- | --- |
| `(edit)` | — |

### `<ui-info-field>`

Import : `InfoFieldComponent`. Couple libellé / valeur en lecture seule. Le contenu projeté remplace la valeur.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `label` | `string` | **requis** |
| `value` | `string \| number \| null \| undefined` | `undefined` |

Contenu projeté : contenu par défaut.

### `<ui-key-figure>`

Import : `KeyFigureComponent`. Chiffre clé avec libellé et info-bulle optionnelle.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `label` | `string` | **requis** |
| `value` | `string \| number` | **requis** |
| `info` | `string \| null` | `null` |
| `highlighted` | `boolean` | `false` |

### `<ui-feature-card>`

Import : `FeatureCardComponent`. Carte de présentation avec icône colorée, texte et lien.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `title` | `string` | **requis** |
| `description` | `string` | **requis** |
| `icon` | `string` | **requis** |
| `tone` | `FeatureCardTone` | `'green'` |
| `label` | `string \| undefined` | aucun |
| `link` | `ButtonLink \| undefined` | aucun |
| `linkLabel` | `string` | libellé `labels.common.learnMore` |

### `<ui-review-card>`

Import : `ReviewCardComponent`. Carte d’avis client.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `review` | `Testimonial` | **requis** |

### `<ui-count-bubble>`

Import : `CountBubbleComponent`. Pile de pastilles rondes (initiale ou icône) avec compteur « +N » et infobulle.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `items` | `CountBubbleItem[]` | **requis** |

### `<ui-project-stack>`

Import : `ProjectStackComponent`. Pastille du premier projet suivie d’une pastille de décompte (`ui-count-bubble`) pour les autres.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `projects` | `CountBubbleItem[]` | **requis** |

### `<ui-count-up>`

Import : `CountUpComponent`. Nombre animé (compteur). Formats `number`, `currency`, `percent`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `value` | `number` | **requis** |
| `format` | `CountUpFormat` | `'number'` |
| `decimals` | `number` | `0` |
| `speed` | `CountUpSpeed` | `'fast'` |
| `duration` | `number \| null` | `null` |
| `animation` | `CountUpAnimation` | `'roll'` |
| `scope` | `CountUpScope` | `'tail'` |

### `<ui-text-reveal>`

Import : `TextRevealComponent`. Texte révélé lettre par lettre : chaque lettre surgit de sous une ligne de masque (sans fondu) et remonte avec une forte décélération, à la suite de la précédente ; plusieurs lettres montent en même temps et dessinent un escalier. Animation 100 % CSS, jouée dès le premier affichage SSR, désactivée sous `prefers-reduced-motion`. Le texte complet reste lisible par les lecteurs d’écran (`sr-only`) ; les mots ne sont jamais coupés en fin de ligne.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `text` | `string \| readonly TextRevealSegment[]` | **requis** |
| `stagger` | `number` (ms entre deux lettres) | `TEXT_REVEAL_STAGGER_MS` (25) |
| `delay` | `number` (ms avant la première lettre) | `0` |
| `letterDuration` | `number` (ms de montée d’une lettre) | `TEXT_REVEAL_LETTER_DURATION_MS` (700) |

Signal public `totalDuration()` : délai en ms jusqu’à ce que la dernière lettre soit posée, à passer à `[uiFadeIn]` pour enchaîner un élément (`<ui-text-reveal #title …/>` puis `<p [uiFadeIn]="title.totalDuration()">`).

`TextRevealSegment` = `{ text, className? }` : un segment porte ses classes (couleur d’accent…) sans interrompre la cascade.

```html
<ui-text-reveal [text]="[{ text: 'Une étude de ' }, { text: 'faisabilité.', className: 'text-(--primary)' }]" />
```

### `<ui-progress-gauge>`

Import : `ProgressGaugeComponent`. Jauge de progression « X / Y étapes » alimentée par un `StepProgress` de `@crepuscule/core`. À son entrée dans le viewport, l’arc se remplit avec la durée et l’easing de `speed` (`COUNT_UP_SPEEDS`), en même temps que le pourcentage `<ui-count-up>` ; immédiat sous `prefers-reduced-motion`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `progress` | `StepProgress` | **requis** |
| `speed` | `CountUpSpeed` | `'fast'` |

## Graphiques

### `<ui-donut-chart>`

Import : `DonutChartComponent`. Graphique en anneau avec légende et libellé central.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `segments` | `ChartSegment[]` | **requis** |
| `title` | `string` | **requis** |
| `centerLabel` | `string` | `''` |

### `<ui-bar-chart>`

Import : `BarChartComponent`. Histogramme groupé (séries × groupes) avec légende.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `groups` | `BarChartGroup[]` | **requis** |
| `series` | `BarChartSeries[]` | **requis** |
| `title` | `string` | **requis** |

### `<ui-split-bar>`

Import : `SplitBarComponent`. Barre unique répartie en segments proportionnels avec légende.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `segments` | `ChartSegment[]` | **requis** |
| `title` | `string` | **requis** |

## Petits éléments et retours visuels

### `<ui-icon>`

Import : `IconComponent`. Icône du sprite (`iconName`) ou fichier personnalisé (`custom`). Taille via `SizeType`, couleur via `color`.

Rendu : une icône du sprite est un `<svg><use href="…/sprite.svg?v=<version>#nom"></svg>`, identique côté serveur et client, sans `effect`, sans requête ni `innerHTML` par instance : le navigateur télécharge et met en cache le sprite une seule fois. La couleur passe par `currentColor`. Une icône `custom` est chargée à part (fichier `custom/<nom>.svg`) ; en attendant, un emplacement vide de la taille de l’icône est réservé (plus de spinner). L’hôte porte `aria-hidden="true"`, le `svg` `focusable="false"`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `iconName` | `string` | **requis** |
| `custom` | `boolean` | `false` |
| `color` | `string` | `'currentColor'` |
| `size` | `SizeType` | `'s'` |

- Les noms disponibles sont listés dans la section Icônes. Variante pleine : suffixe `-solid` (`bell-solid`).

### `<ui-badge>`

Import : `BadgeComponent`. Pastille de statut. `variant="auto"` colore le fond d’après la première lettre du texte (`AutoColorPipe`).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `text` | `string \| number` | **requis** |
| `variant` | `BadgeVariantType` | `'primary'` |
| `size` | `SizeType` | `'s'` |
| `dot` | `boolean` | `false` |
| `pulse` | `boolean` | `false` |
| `removable` | `boolean` | `false` |
| `removeLabel` | `string \| undefined` | libellé `labels.common.removeItem(texte)` (« Retirer … ») |

| Sortie | Valeur émise |
| --- | --- |
| `(removed)` | — |

- Les couleurs viennent de `ColorType`.

### `<ui-avatar>`

Import : `AvatarComponent`. Avatar rond : initiale du prénom sur fond coloré (`AutoColorPipe`).

| Entrée | Type | Défaut |
| --- | --- | --- |
| `firstName` | `string` | **requis** |
| `size` | `SizeType` | `'s'` |

### `<ui-spinner>`

Import : `SpinnerComponent`. Indicateur de chargement.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `size` | `SizeType` | `'xl'` |
| `color` | `SpinnerColorType` | `'primary'` |
| `loadUserInfo` | `boolean` | `false` |
| `loadText` | `boolean` | `loadUserInfo` |

### `<ui-toast>`

Import : `ToastComponent`. Hôte des notifications. À placer **une seule fois** dans le gabarit racine ; les messages se déclenchent par `ToastService`.

- Déclenchement : `inject(ToastService).success(...)`, `.error(...)`, `.info(...)`, `.warning(...)`.
- Deux régions présentes dès le chargement : `role="status"` (succès, info) et `role="alert"` (avertissement, erreur).
- Le minuteur se met en pause au survol et au focus ; bouton de fermeture libellé `labels.common.close`.
- Le message est affiché en texte : seul `<strong>…</strong>` est reconnu (mise en gras), toute autre balise s’affiche telle quelle. `{ html: true }` injecte du HTML (assaini par Angular) : à réserver aux messages internes, jamais à une saisie de l’utilisateur.

### `<ui-info-tooltip>`

Import : `InfoTooltipComponent`. Icône « i » avec infobulle.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `text` | `string` | **requis** |
| `position` | `Position` | `'top'` |
| `size` | `SizeType` | `'m'` |

### `time[uiTime]`

Import : `TimeComponent`. Élément `<time>` formaté : `<time [uiTime]="date"></time>`.

| Entrée | Type | Défaut |
| --- | --- | --- |
| `uiTime` | `string \| Date` | **requis** |

## Directives

| Sélecteur | Classe | Rôle | Entrées |
| --- | --- | --- | --- |
| `[uiChoiceControl]` | `ChoiceControlDirective` | Fait d’un élément quelconque un contrôle de choix accessible : `role` (`radio`, `checkbox` ou `button`), `aria-checked`, `aria-disabled`, `tabindex`, activation par `Espace` / `Entrée` (déclenche le `click` de l’hôte). Dans un `uiRadioGroup`, un radio suit la tabulation itinérante du groupe. | `uiChoiceControl`: `ChoiceRole`<br>`checked`: `boolean` = `false`<br>`disabled`: `boolean` = `false` |
| `[uiFadeIn]` | `FadeInDirective` | Fait apparaître l’élément par un fondu d’opacité : sur place (`fadeVariant` `'fade'`) en montant du bas vers le haut (`'up'`) ou en descendant du haut vers le bas (`'down'`) ; pour ces deux variantes, l’hôte doit être un bloc ou un élément flex pour que la translation s’applique. `'blur'` passe d’un flou de 12 px au net, sans fondu ; le filtre n’est appliqué que pendant l’attente et l’animation, jamais ensuite. Animation CSS jouée dès le premier affichage SSR, désactivée sous `prefers-reduced-motion`. L’entrée est le délai avant l’apparition. | `uiFadeIn`: `number` = `0`<br>`fadeDuration`: `number` = `FADE_IN_DURATION_MS` (1000)<br>`fadeVariant`: `FadeInVariant` = `'fade'` |
| `[uiRadioGroup]` | `RadioGroupDirective` | Groupe de radios (`role="radiogroup"`) à tabulation itinérante : un seul arrêt `Tab` (option cochée, sinon la première active), `↑` `↓` `←` `→` `Home` `End` déplacent le focus et cochent l’option. Accueille des `ui-choice-card` de type `radio` ou des éléments `uiChoiceControl="radio"`. Le nommer par `aria-label` ou `aria-labelledby`. | aucune |
| `[uiRevealItem]` | `RevealItemDirective` | Décale l’apparition d’un enfant d’un conteneur `uiReveal` (l’entrée est son rang). | `uiRevealItem`: `number` |
| `[uiReveal]` | `RevealDirective` | Anime l’apparition d’un élément à son entrée dans le viewport (`uiReveal` active, `revealSpeed` multiplie la durée). Tous les éléments partagent un seul `IntersectionObserver` (`VisibilityObserverService`). | `uiReveal`: `boolean` = `true`<br>`revealSpeed`: `number` = `1` |
| `[uiSkeleton]` | `SkeletonDirective` | Remplace le contenu par un squelette de chargement tant que `uiSkeleton` est vrai (`skeletonWidth`, `skeletonHeight`, `skeletonVariant`). | `uiSkeleton`: `boolean` = `false`<br>`skeletonWidth`: `string \| undefined`<br>`skeletonHeight`: `string \| undefined`<br>`skeletonVariant`: `SkeletonVariant` = `'text'` |
| `td[uiTableCell]` | `TableCellDirective` | Cellule de tableau stylée (`align`). | `align`: `TableCellAlign` = `TABLE_CELL_DEFAULT_ALIGN` |
| `[uiTableHeaderCell]` | `TableHeaderCellDirective` | En-tête de colonne stylé (`align`). | `align`: `TableCellAlign` = `TABLE_CELL_DEFAULT_ALIGN` |
| `[uiTooltip]` | `TooltipDirective` | Infobulle sur n’importe quel élément (`uiTooltip` = texte, `tooltipPosition`, `tooltipDelay`). S’affiche aussi au focus clavier, se ferme sur `Échap`, perte de focus ou défilement ; `role="tooltip"` relié à l’hôte par `aria-describedby` (sauf si son `aria-label` dit déjà la même chose). | `uiTooltip`: `string`<br>`tooltipPosition`: `Position` = `'top'`<br>`tooltipDelay`: `number` = `200` |

## Pipes

| Pipe | Classe | Rôle |
| --- | --- | --- |
| `autoColor` | `AutoColorPipe` | Texte → couleur hexadécimale pastel selon sa première lettre ; utilisée par `ui-avatar` et `ui-badge variant="auto"` |
| `fileSize` | `FileSizePipe` | Octets → « 1,2 Mo » (`ByteUtil.formatSize`) |
| `fullDateTime` | `FullDateTimePipe` | Date → date et heure complètes en français |
| `shortDate` | `ShortDatePipe` | Date → date courte |

## Services

Tous sont `providedIn: 'root'`.

| Service | Rôle | API publique |
| --- | --- | --- |
| `ToastService` | Notifications (affichées par `<ui-toast />`) | `success`, `info`, `warning`, `error` (`message`, `options?: ToastOptions \| number` ; durée par défaut `TOAST_DURATION_MS` = 4 s, `TOAST_ALERT_DURATION_MS` = 8 s pour avertissements et erreurs, `0` = jusqu’à fermeture) ; `dismiss(id)`, `pause(id)`, `resume(id)`, signal `toasts` (lecture seule) |
| `ThemeService` | Thème clair / sombre / auto (auto = sombre de 20 h à 6 h), mémorisé en cookie | `initializeTheme()`, `setPreference(ThemeType)`, `toggleTheme()` ; signaux `preference`, `currentTheme`, `isDarkMode`, `toggleIcon`, `toggleLabel` ; `ThemeService.initializeAppTheme()` pour `provideAppInitializer` |
| `IconService` | URL versionnée du sprite, variante pleine et chargement des icônes `custom` (nécessite `HttpClient` pour ces dernières) | `spriteUrl`, `resolve(name, solid)`, `load(path)` ; **dépréciés** : `preload()` et le signal `icons` pour les icônes du sprite (inutiles depuis le rendu par `<use>`, retrait prévu) |
| `CookieService` | Lecture / écriture de cookies | `get`, `set(key, value, maxAge)`, `remove` |
| `ExportService` | Export de données tabulaires | `exportToCSV(data, columns, filename)`, `exportToExcel(data, columns, filename)` |
| `FilePreparationService` | Prépare un fichier avant envoi (conversion des photos d’appareil, etc.) | `prepare(file): Promise<File>` |
| `PdfjsService` | Chargement de pdf.js et ouverture de documents | `loadLibrary`, `openDocument`, `loadPages`, `renderTextLayer` |
| `PdfPrintService` | Impression d’un PDF avec progression | `print(pdf, onProgress)` |
| `DocumentRenderQueueService` | File de rendu des pages PDF (interne à la visionneuse) | `attach`, `detach`, `register`, `unregister`, `invalidate` |

## Configuration (jetons d’injection)

| Jeton | Type | Rôle |
| --- | --- | --- |
| `UI_CONFIG` | `UiConfig` | `iconBaseUrl`, `iconSpriteFile`, `themeCookieName`, `pdfjsBaseUrl`, `fileRules` |
| `UI_LABELS` | `UiLabels` | Tous les textes (sections `common`, `navigation`, `calendar`, `carousel`, `pagination`, `filter`, `password`, `feedback`, `theme`, `upload`, `attachment`, `imageViewer`, `viewer`, `date`, `errors`, `fallbackError`) |
| `UI_FILE_GATEWAY` | `UiFileGateway` | Accès aux fichiers du projet (requis par `ui-upload`, `ui-attachment`, `ui-message-bubble`) |

`UI_CONFIG` et `UI_LABELS` ont des valeurs par défaut ; `provideUi(options)` les personnalise (`fileRules`, chemins, libellés). `UI_FILE_GATEWAY` se fournit séparément :

```ts
interface UiFileGateway {
  downloadFile(filename: string): Observable<Blob>;
  deleteUpload(id: string): Observable<void>;
  getFileUrl(filename: string): string;
  describeError(error: unknown, fallback: string): string;
}
```

Messages d’erreur de formulaire : table `UI_LABELS.errors` (une clé par erreur de validation Angular : `required`, `email`, `minlength`, `maxlength`, `min`, `max`, …). Une clé absente retombe sur `fallbackError`. Ajouter une erreur métier : `provideUi({ labels: { errors: { siret: (): string => 'SIRET invalide' } } })`. `FormError.getErrorMessage(control, labels)` calcule le message.

## Utilitaires exportés

| Domaine | Fonctions |
| --- | --- |
| Filtres | `filterText`, `filterChoice`, `filterList`, `splitFilterList`, `joinFilterList`, `toggleFilterListValue`, `isSearchFilter`, `isChoiceFilter`, `isMultiChoiceFilter`, `emptyFilterValue`, `clearedFilterEntries`, `isFilterActive`, `filterChips`, `filterTriggers`, `sameFilters`, `filterReader`, `filterChanges` |
| Fichiers | `acceptAttributeFor`, `maxFileSizeFor`, `validateFile` (par profil de `fileRules`), `resolveMimeType`, `isCameraPhoto`, `attachmentKind`, `mimetypeFromFilename`, `splitFilename`, `isUploadedFile`, `downloadBlob`, `splitUploadLimit` |
| Upload | `uploadProgressEvent`, `toUploadEvent`, `overallUploadProgress`, `completedUpload` |
| Signaux et ressources | `mapSignal`, `resourceValue`, `toastOnError` (toast sur erreur d’une `resource`), `requireParams` |
| Graphiques | `chartTotal`, `toDonutArcs`, `toBarParts`, `toBarChartGroups`, `barChartSummary`, `chartSummary` |
| Calendrier | `maskCalendarInput`, `parseCalendarInput`, `formatCalendarDisplay`, `formatCalendarValue`, `countCalendarDigits`, `locateCalendarCaret` |
| Thème | `resolveScheduledTheme`, `millisecondsUntilNextSwitch` |
| Divers | `highlightMatches`, `resolveAssetUrl`, `runWhenIdle`, `withTimeout` |
| Validation | `FormError` (message d’erreur d’un contrôle), `ValidationErrorDetail` |

## Types de données courants

```ts
type SizeType = 'xxs' | 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl';
type ColorType = 'primary' | 'accent' | 'secondary' | 'secondary-dark' | 'danger' | 'success' | 'info' | 'warning' | 'yellow' | 'green' | 'red';
type ButtonColorType = Exclude<ColorType, 'accent'>;
type ButtonSizeType = SizeType | 'full';
type BadgeVariantType = ColorType | 'auto';
type Position = 'top' | 'bottom' | 'left' | 'right';
type PopoverAlign = 'start' | 'end';
type ChartTone = 'primary' | 'green' | 'blue' | 'yellow' | 'red' | 'purple' | 'neutral';
type DialogSize = 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl' | 'full';
type SkeletonVariant = 'text' | 'circle' | 'rectangle' | 'button';
type TableCellAlign = 'start' | 'center' | 'end';
type FileDropzoneVariant = 'zone' | 'compact' | 'button' | 'icon' | 'hidden';
type AttachmentVariant = 'row' | 'media' | 'inline';
type ChoiceRole = 'radio' | 'checkbox' | 'button';
type ChoiceCardType = ChoiceRole;
type ToggleButtonVariant = 'pill' | 'segmented';
type ToggleButtonTone = 'primary' | 'neutral';
type FeatureCardTone = 'yellow' | 'purple' | 'green' | 'blue' | 'red';
type CountUpFormat = 'number' | 'currency' | 'percent';
type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface IconType { name: string; position?: 'left' | 'right'; color?: string; size?: SizeType; custom?: boolean }
interface DropdownOption { label: string; value: string | number; icon?: string; disabled?: boolean; separator?: boolean; danger?: boolean; warning?: boolean; action?: () => void }
interface AccordionItem { id: string; title: string; content?: string; icon?: string; disabled?: boolean; expanded?: boolean }
interface Tab { id: string; label: string; icon?: string; disabled?: boolean }
interface Step { id: string; label: string; description?: string; icon?: string; completed?: boolean; error?: boolean; valid?: boolean }
interface ToggleOption { label: string; value: string | number | boolean; disabled?: boolean; count?: number; icon?: string }
interface Breadcrumb { label: string; url?: string; icon?: string }
interface RecapItem { label: string; value: string }
interface CountBubbleItem { label: string; icon?: string }
interface Testimonial { quote: string; name: string; date: string; role: string }
interface BentoCardButton { label: string; icon?: IconType; color?: ButtonColorType; iconOnly?: boolean; ariaLabel?: string; disabled?: boolean }
interface CarouselSlide { step?: number; title: string; image?: string; imageAlt?: string; description?: string; link?: string; badge?: string; details?: CarouselSlideDetail[] }
interface ChartSegment { key: string; label: string; value: number; tone: ChartTone; display?: string }
interface BarChartSeries { key: string; label: string; tone: ChartTone }
interface BarChartGroup { key: string; label: string; values: number[] }
interface TableSort { key: string; order: SortOrder }

interface DataTableColumn<T> { key: string; label: string; sortable?: boolean; filterable?: boolean; width?: string; align?: 'left' | 'center' | 'right'; render?: (value: unknown, row: T) => string; cellClass?: string | ((row: T) => string) }
interface DataTableConfig { selectable?: boolean; exportable?: boolean; searchable?: boolean; pageSizeOptions?: number[]; defaultPageSize?: number; stickyHeader?: boolean }

interface FilterOption { label: string; value: string }
type FilterDef<K extends string> =
  | { kind: 'search'; key: K; label: string; placeholder: string }
  | { kind: 'choice'; key: K; label: string; options: FilterOption[]; dateKey?: K }
  | { kind: 'multi'; key: K; label: string; options: FilterOption[] };
type FilterForm<K extends string> = FormGroup<{ [P in K]: FormControl<string> }>;

interface UiFileRule { type: string; mimeTypes: string[]; extensions: string[]; maxSize: number }
type UploadEvent<T extends UploadedFile = UploadedFile> =
  | { kind: 'progress'; progress: { phase: 'preparing' | 'sending' | 'processing' | 'done'; percent: number } }
  | { kind: 'done'; upload: T };
type FileUploader<T extends UploadedFile = UploadedFile> = (file: File) => Observable<UploadEvent<T>>;
type FilePreviewLoader<T extends AttachmentSource = UploadedFile> = (file: T) => Observable<Blob>;

interface DocumentViewerExtension {
  toolbar: TemplateRef<void> | null;
  actions: TemplateRef<void> | null;
  pageOverlay: TemplateRef<DocumentPageOverlayContext> | null;
  scrollerHeight: string | null;
  opened: () => void;
  closed: () => void;
}
```

`UploadedFile`, `PaginationMeta`, `StepProgress`, `SortOrder` viennent de `@crepuscule/core`.

## Styles fournis

`@crepuscule/ui/styles/ui.css` regroupe :

| Fichier | Contenu |
| --- | --- |
| `tokens.css` | Variables CSS (couleurs, rayons `--round-*`, espacement) et thème sombre `[data-theme='dark']` |
| `components.css` | Styles des boutons (`.btn`), champs (`.input-field`, `.input-label`, `.input-text`), cases (`.custom-checkbox`) et interrupteurs (`.custom-toggle`) |
| `utilities.css` | Classes de couleur `e-primary`, `e-accent`, `e-secondary`, `e-secondary-dark`, `e-success`, `e-info`, `e-warning`, `e-danger`, `e-red-300`, `e-yellow-300`, `e-green-300` ; `background-opacity`, `background-opacity-layer`, `bar-frosted` (calque translucide flouté des barres de navigation, teinté par `--bar-tint`), `bar-frosted-primary-light` (cf. `BAR_SURFACE_MAP`) ; `scrollbar-thin` |
| `layout.css` | Classes `container` et `container-xl` (conteneurs de page) |
| `animations.css` | `@keyframes` utilisés par les composants ; sous `prefers-reduced-motion: reduce`, animations et transitions ramenées à 0,01 ms (les événements `animationend` et `animate.leave` se déclenchent toujours). Une animation qui pilote une action à sa fin (barre de progression d’un carrousel) doit garder `motion-reduce:animate-none` |

Jetons principaux : `--primary`, `--primary-light`, `--primary-text`, `--secondary`, `--accent`, `--background`, `--background-light`, `--text-primary`, `--text-secondary`, `--text-tertiary`, `--text-inverse`, `--text-link`, `--success`, `--info`, `--warning`, `--danger` (et variantes `-light`), `--gray-100` / `200` / `500` / `600`, `--round-xxs` / `xs` / `s` / `m`. Surcharger un jeton dans la feuille du projet (après l’import de `ui.css`) change le design de toute la librairie.

La police n’est pas fournie : le projet déclare la sienne (`@theme { --font-sans: '…', sans-serif; }`).

## Icônes

Sprite `assets/icons/sprite.svg` (155 symboles ; 51 ont une variante `-solid`). Noms disponibles : `activity`, `add`, `alert`, `archive`, `arrow-left`, `arrow-right`, `arrow-turn-backward`, `arrow-up-right`, `arrow-vertical`, `badge-euro`, `bell`, `biometric-access`, `briefcase`, `building`, `calendar`, `cancel`, `check`, `checkmark-circle`, `chef`, `chevron-down`, `chevron-left`, `chevron-right`, `chevron-up`, `chevron-up-down`, `circle`, `clipboard-list`, `clock`, `compass`, `computer`, `cookie`, `copy`, `credit-card`, `cursor`, `customer-support`, `dashboard`, `delete`, `discount-tag`, `download`, `edit`, `electric-tower`, `eraser`, `factory`, `file`, `file-box`, `fingerprint-scan`, `folder`, `folder-add`, `highlighter`, `home`, `image`, `info`, `invoice`, `locate`, `location`, `lock-keyhole`, `login`, `logout`, `logs`, `mail`, `marker`, `message`, `message-multiple`, `message-question`, `minus`, `moon`, `more-vertical`, `newspaper`, `package-delivered`, `palette`, `pause`, `pdf`, `pen`, `play`, `police-cap`, `printer`, `redo`, `refresh`, `rocket`, `router`, `ruler`, `search`, `send-horizontal`, `settings`, `sheriff`, `smart-phone`, `square`, `sun`, `sun-moon`, `tablet`, `task-done`, `text`, `undo`, `upload`, `user`, `user-add`, `user-block`, `user-check`, `user-circle`, `user-group`, `view`, `view-off`, `work`, `google`, `marianne-france`.

Les sources SVG individuelles sont dans `assets/icons/hugeicons/` (non publiées). Après toute modification de `sprite.svg`, lancer `npm run icons` (fait aussi par `npm run build` et `npm start`) : le script `scripts/generate-icon-sprite.mjs` ajoute `viewBox` et `fill="currentColor"` aux symboles qui n’en ont pas, refuse les identifiants en double et régénère `src/lib/constants/icon-sprite.constant.ts` (`ICON_SPRITE_VERSION`, hash du contenu ajouté à l’URL du sprite, et `ICON_SOLID_NAMES`, lu par `IconService.resolve()`). Une icône propre au projet se charge avec `custom` : `<ui-icon iconName="logo" [custom]="true" />` lit `<iconBaseUrl>/custom/logo.svg`.
