# Changelog

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions [SemVer](https://semver.org/lang/fr/).

## [Non publié]

### Ajouté

- `<ui-data-table>` : entrée `trackBy` (DOM des lignes conservé au rechargement), signal `selectedSet`. `<ui-toggle-button>` : entrée `ariaLabel`. `ToastService` : `dismiss(id)`, `pause(id)`, `resume(id)`, options `{ duration, html }`. Constantes `TOAST_DURATION_MS`, `TOAST_ALERT_DURATION_MS`, `INPUT_AUTOCOMPLETE_DEBOUNCE_MS`, `DIALOG_*_CLASSES`, `TABS_*_CLASSES` ; type `DialogSize` dans `models/dialog-size.type.ts`.
- Libellés : `common.removeItem(label)`, `common.sortBy(column)`.
- `<ui-input>`, `<ui-select>` et `<ui-text-area>` : entrée `tooltip` (icône « i » à côté du libellé, rendue par `<ui-info-tooltip>` comme dans `<ui-input-number>`).
- Script `npm run icons` (`scripts/generate-icon-sprite.mjs`, lancé par `build`, `start` et par `copy-assets.mjs` du client) : normalise le sprite (`viewBox`, `fill="currentColor"`), refuse les identifiants en double et génère `ICON_SPRITE_VERSION` et `ICON_SOLID_NAMES` (`constants/icon-sprite.constant.ts`, exportés). `IconService.spriteUrl` : URL du sprite versionnée par son contenu.
- Directives `uiRadioGroup` (groupe de radios à tabulation itinérante, flèches, `Home` / `End`) et `uiChoiceControl` (rôle `radio` / `checkbox` / `button`, `aria-checked`, activation `Espace` / `Entrée`) ; types `ChoiceRole` et `RadioGroupItem`.
- `<ui-radio>` : entrée `decorative` (indicateur `aria-hidden`, non focalisable). `<ui-check-box>` : entrée `ariaLabel`. `<ui-field-error>` : entrée `id`.
- Libellés : `password.show`, `password.requirementMet`, `password.requirementUnmet`, `common.selectAll`, `common.selectRow`.
- `<ui-image-viewer>` : image agrandie sans dialog (fond flouté, chevrons, bandeau de détails) ; `<ui-attachment>` l’utilise pour « Détails » et gagne l’entrée `siblings`.
- `COMPONENTS.md` : catalogue de l'API (composants, directives, pipes, services, jetons, types, styles, icônes).
- Styles `utilities.css` (classes `e-*`, `scrollbar-thin`, `background-opacity*`) et `layout.css` (`container`, `container-xl`) déplacés depuis le projet d'origine.
- README : procédure d'installation dans un autre projet et de refactoring.

### Modifié

- `uiTooltip` : largeur bornée à `min(20rem, 100vw - 2rem)` pour que les textes longs passent à la ligne, rayon ramené de `2rem` à `1rem` (une ligne garde sa forme de pilule).
- Mouvement réduit global (`styles/animations.css`) : sous `prefers-reduced-motion: reduce`, animations et transitions ramenées à 0,01 ms ; les `motion-reduce:transition-none` / `animate-none` devenus redondants sont retirés (sauf les barres de progression pilotant le carrousel). Le spinner garde une rotation lente.
- `ToastService` : `toasts` devient un signal en lecture seule ; `startRemoveToast(id)` est remplacé par `dismiss(id)` (la sortie est animée par `animate.leave`, plus de délai de 300 ms).
- `<ui-badge>` : `removeLabel` devient optionnel ; par défaut « Retirer {texte} ».
- `<ui-dialog>`, `<ui-input>`, `<ui-text-area>` : classes et états calculés par `computed` (plus d’appels de méthode dans les gabarits) ; état du `FormControl` suivi par l’utilitaire interne `controlChanges()`, aussi utilisé par `<ui-field-error>`.
- `uiReveal` et `<ui-count-up>` partagent un `IntersectionObserver` par marge (`VisibilityObserverService`) au lieu d’un par élément.
- `<ui-icon>` : rendu par `<svg><use href="…/sprite.svg?v=<version>#nom">` au lieu d’un `innerHTML` par instance. Plus d’`effect` ni de requête pour les icônes du sprite, rendu identique côté serveur (les icônes apparaissent dans le HTML SSR), plus de spinner au chargement (emplacement vide pour les icônes `custom`). Les membres publics `safeIcon` et `isLoading` sont retirés.
- `IconService.resolve()` lit la liste générée `ICON_SOLID_NAMES` (fonctionne sans avoir chargé le sprite). `preload()` et le signal `icons` (pour les icônes du sprite) sont dépréciés ; le client et la vitrine n’appellent plus `preload()`.
- `ChoiceCardType` est désormais défini dans `models/choice-card-type.type.ts` (alias de `ChoiceRole`), toujours exporté par `@crepuscule/ui`.
- `<ui-select>` : l’entrée `id` devient `string | undefined` (identifiant généré par défaut).
- `<ui-attachment>` : les images du viewer sont mises en cache pendant l’ouverture (plus de nouveau téléchargement en revenant en arrière) et les voisines sont préchargées.
- `<ui-image-viewer>` : animation de fermeture (`(closed)` émis à sa fin), balayage tactile pour naviguer, chevrons en bas de l’écran sur mobile.

- `<ui-image-viewer>` : l’entrée `file: AttachmentSource` remplace `name`, `alt`, `size` et `createdAt` ; la sortie `navigate` (index demandé) remplace `previous` et `next`.
- Libellés : `attachment.previous`, `attachment.next` et `attachment.close` deviennent la section `imageViewer`.
- `standalone: true` retiré des composants, directives et pipes (implicite depuis Angular 19).

### Corrigé

- `<ui-tabs>` : motif ARIA complet (`tablist` / `tab` / `tabpanel`, `aria-selected`, `aria-controls`), tabulation itinérante, `←` `→` `Home` `End` ; icône par `ui-icon` au lieu de `<i [class]>` ; anneau de focus visible.
- `<ui-toggle-button>` : `role="tab"` sans panneau remplacé par un groupe de radios (`uiRadioGroup`, `aria-checked`), flèches, désactivation par le formulaire respectée, anneau de focus.
- Toasts : avertissements et erreurs annoncés en `role="alert"`, minuteur en pause au survol et au focus, bouton de fermeture (WCAG 2.2.1), erreurs affichées 8 s. Message rendu en texte (plus d’`innerHTML` par défaut : un nom de fichier saisi ne peut plus injecter de balise).
- `<ui-data-table>` : `aria-sort` sur les en-têtes triables, bouton de tri libellé et focus visible ; plus de `includes()` par ligne (coût quadratique) ni de recalcul des cellules à chaque vérification.
- `<ui-text-area>` : hauteur automatique par `field-sizing: content` (plus de recalcul forcé de la mise en page à chaque frappe ni de `setTimeout`).
- `<ui-badge>` : bouton de suppression avec anneau `focus-visible`.
- `<ui-input>` en `search` sans libellé : l’`aria-label` retombe sur le placeholder.
- Accessibilité des formulaires : `<ui-input>`, `<ui-text-area>`, `<ui-input-number>`, `<ui-select>` et `<ui-calendar>` reçoivent un `id` unique par défaut (`uniqueId()`, fini les `id` dérivés du libellé ou de `Math.random()`), un libellé relié (y compris l’autocomplete ; `aria-label` pour `search`), `aria-invalid` et `aria-describedby` vers leur erreur, annoncée par `<ui-field-error>` (`role="alert"`). Bouton œil du mot de passe libellé, avec `aria-pressed` ; règles du mot de passe lues « respectée » / « non respectée », symboles décoratifs.
- `<ui-check-box>` : identifiant unique (plus de doublon `id="checkbox"`), nommée par son libellé, un seul arrêt `Tab`, `Espace` sans défilement de la page, `aria-checked="mixed"` et icône `minus` à l’état indéterminé, désactivation respectée (y compris `FormControl.disable()`). Cases du `<ui-data-table>` libellées.
- `<ui-choice-card>` : la carte est focalisable et activable au clavier pour les trois types, sans rôle interactif imbriqué (la `ui-check-box` interne est supprimée) ; couleur du chevron corrigée (`var(--primary)`). `<ui-filter-choice-card>` : un arrêt `Tab`, flèches pour choisir.
- Accessibilité clavier des overlays : `<ui-dropdown>` (menu ARIA, flèches, focus rendu au bouton), `<ui-select>` et l’autocomplete de `<ui-input>` (combobox, flèches, `aria-activedescendant`), `<ui-popover>` et `uiTooltip` (ouverture au focus clavier, `Échap`, liens ARIA), `<ui-confirm-dialog>` (`alertdialog`, `OverlayService`), bouton de fermeture de `<ui-dialog>` (vrai bouton libellé, titre relié). Libellé ajouté : `common.close`.
- Performance : `<ui-dropdown>`, `<ui-input>`, `<ui-popover>` et `uiTooltip` ne posent plus d’écouteurs globaux (`document`, `window`) qu’à l’ouverture, via `listenWhile()`.
- `<ui-popover>` : un clic dans un autre popover ferme bien le premier. `<ui-dropdown>` : une option de valeur `0` est reconnue comme sélectionnée.

- `<ui-dialog>` et `<ui-image-viewer>` passent par un `OverlayService` interne : fermer un overlay ouvert par-dessus un autre ne débloque plus le défilement de la page, `Échap` ne ferme plus que l’overlay du dessus, et le focus est pris à l’ouverture, piégé (`Tab`) puis rendu au déclencheur.

## [0.1.0] - 2026-11-14

### Ajouté

- 58 composants génériques extraits de Mon Dossier Permis (formulaires, overlays, navigation, tableaux et filtres, cartes, graphiques, upload, pièces jointes, visionneuse PDF).
- Directives `uiTooltip`, `uiReveal`, `uiRevealItem`, `uiSkeleton`, `uiTableCell`, `uiTableHeaderCell`.
- Services `ToastService`, `ThemeService`, `IconService`, `CookieService`, `ExportService`, `PdfjsService`, `PdfPrintService`, `FilePreparationService`.
- `provideUi()`, jetons `UI_CONFIG`, `UI_LABELS` (français par défaut) et `UI_FILE_GATEWAY`.
- Extension de la visionneuse PDF : `DocumentViewerExtension`.
- Styles (`styles/ui.css` : jetons, thème sombre, composants, animations) et sprite d'icônes.
- Application vitrine (`showcase/`).
