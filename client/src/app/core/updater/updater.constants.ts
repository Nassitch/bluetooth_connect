import { UpdatePhase, UpdateStage } from './updater.type';

export const UPDATER_COMMANDS = {
  checkUpdate: 'check_update',
  installUpdate: 'install_update',
} as const;

export const INSTALL_PROGRESS_ARGUMENT = 'onProgress';

export const CHECKING_PHASE: UpdatePhase = { stage: 'checking' };

export const DOWNLOAD_START_PHASE: UpdatePhase = { stage: 'downloading', downloaded: 0, total: null };

export const UPDATE_STAGE_MESSAGES: Record<UpdateStage, string> = {
  checking: 'Recherche de mises à jour…',
  downloading: 'Téléchargement de la mise à jour…',
  installing: 'Installation de la mise à jour…',
};

export const VERSION_PREFIX = 'v';
