import { InvokeArgs, invoke, isTauri } from '@tauri-apps/api/core';
import { ZodType } from 'zod';

import { TAURI_UNAVAILABLE_MESSAGE, UNKNOWN_ERROR_MESSAGE } from './tauri-command.constants';

export class TauriCommandUtil {
  public static ensureAvailable(): void {
    if (!isTauri()) {
      throw new Error(TAURI_UNAVAILABLE_MESSAGE);
    }
  }

  public static async invoke<T>(command: string, schema: ZodType<T>, args?: InvokeArgs): Promise<T> {
    TauriCommandUtil.ensureAvailable();
    try {
      return schema.parse(await invoke<unknown>(command, args));
    } catch (error: unknown) {
      throw new Error(TauriCommandUtil.describe(error));
    }
  }

  public static describe(error: unknown): string {
    if (typeof error === 'string') {
      return error;
    }
    return error instanceof Error ? error.message : UNKNOWN_ERROR_MESSAGE;
  }
}
