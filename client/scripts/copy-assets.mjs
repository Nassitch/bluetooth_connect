import { cpSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const clientRoot = join(import.meta.dirname, '..');
const spriteSource = join(clientRoot, '..', 'packages', 'shared', 'ui', 'assets', 'icons', 'sprite.svg');
const iconTarget = join(clientRoot, 'public', 'assets', 'icons');

mkdirSync(iconTarget, { recursive: true });
cpSync(spriteSource, join(iconTarget, 'sprite.svg'));
