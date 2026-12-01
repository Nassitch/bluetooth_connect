# @crepuscule/core

Utilitaires et types TypeScript purs, sans dépendance, utilisables côté navigateur comme côté Node.js. Double build CommonJS (`dist/`) et ESM (`dist/esm/`), `sideEffects: false`.

```ts
import { ByteUtil, DateUtil, PaginationUtil, SortOrder } from '@crepuscule/core';
```

## Installation

```bash
npm install @crepuscule/core
```

Le projet consommateur déclare le registre du scope dans son `.npmrc` :

```ini
@crepuscule:registry=https://npm.pkg.github.com
```

## Développement

```bash
npm run build        # dist/ (CJS) + dist/esm/ (ESM)
npm run pack:check   # contenu du paquet publié, sans publier
```

Règle : aucune dépendance runtime, aucun code métier.
