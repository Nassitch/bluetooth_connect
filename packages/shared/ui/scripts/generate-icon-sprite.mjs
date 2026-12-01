import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const uiRoot = join(import.meta.dirname, '..');
const spritePath = join(uiRoot, 'assets', 'icons', 'sprite.svg');
const constantPath = join(uiRoot, 'src', 'lib', 'constants', 'icon-sprite.constant.ts');

const DEFAULT_VIEW_BOX = '0 0 24 24';
const SOLID_SUFFIX = '-solid';
const VERSION_LENGTH = 8;

const normalizeSymbol = (attributes) => {
  const additions = [];
  if (!/\sviewBox=/.test(attributes)) {
    additions.push(`viewBox="${DEFAULT_VIEW_BOX}"`);
  }
  if (!/\s(?:fill|stroke)=/.test(attributes)) {
    additions.push('fill="currentColor"');
  }
  return additions.length ? `${attributes} ${additions.join(' ')}` : attributes;
};

const source = readFileSync(spritePath, 'utf8');
const sprite = source.replace(
  /<symbol(\s[^>]*?)>/g,
  (_match, attributes) => `<symbol${normalizeSymbol(attributes)}>`
);

const ids = [...sprite.matchAll(/<symbol\s[^>]*?\bid="([^"]+)"/g)].map(([, id]) => id);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) {
  throw new Error(`Duplicate icon ids in sprite.svg: ${[...new Set(duplicates)].join(', ')}`);
}

const solidNames = ids.filter((id) => id.endsWith(SOLID_SUFFIX)).sort();
const version = createHash('sha256').update(sprite).digest('hex').slice(0, VERSION_LENGTH);

if (sprite !== source) {
  writeFileSync(spritePath, sprite);
}

const constant = [
  `export const ICON_SPRITE_VERSION: string = '${version}';`,
  '',
  'export const ICON_SOLID_NAMES: ReadonlySet<string> = new Set<string>([',
  ...solidNames.map((name) => `  '${name}',`),
  ']);',
  '',
].join('\n');

const current = (() => {
  try {
    return readFileSync(constantPath, 'utf8');
  } catch {
    return '';
  }
})();

if (constant !== current) {
  writeFileSync(constantPath, constant);
}

console.info(`Icon sprite: ${ids.length} symbols, ${solidNames.length} solid, version ${version}`);
