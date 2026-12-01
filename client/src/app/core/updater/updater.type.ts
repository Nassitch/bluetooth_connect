import { UpdateProgress } from '@bluetooth-connect/shared';

export interface UpdateCheckingPhase {
  stage: 'checking';
}

export type UpdatePhase = UpdateCheckingPhase | UpdateProgress;

export type UpdateStage = UpdatePhase['stage'];
