import { z } from 'zod';

import { TAURI_UNAVAILABLE_MESSAGE, UNKNOWN_ERROR_MESSAGE } from './tauri-command.constants';
import { TauriCommandUtil } from './tauri-command.util';

describe('TauriCommandUtil', () => {
  it('should reject when Tauri is not available', async () => {
    await expect(TauriCommandUtil.invoke('check_update', z.null())).rejects.toThrow(TAURI_UNAVAILABLE_MESSAGE);
  });

  it('should throw when Tauri is not available', () => {
    expect(() => TauriCommandUtil.ensureAvailable()).toThrow(TAURI_UNAVAILABLE_MESSAGE);
  });

  it('should describe string errors as is', () => {
    expect(TauriCommandUtil.describe('la mise à jour a échoué')).toBe('la mise à jour a échoué');
  });

  it('should describe Error instances by their message', () => {
    expect(TauriCommandUtil.describe(new Error('hors ligne'))).toBe('hors ligne');
  });

  it('should fall back to a generic message for unknown errors', () => {
    expect(TauriCommandUtil.describe(42)).toBe(UNKNOWN_ERROR_MESSAGE);
  });
});
