import type { StepProgress } from './step-progress.interface';

export function sumStepProgress(parts: readonly StepProgress[]): StepProgress {
  return parts.reduce(
    (sum: StepProgress, part: StepProgress): StepProgress => ({
      completed: sum.completed + part.completed,
      total: sum.total + part.total,
    }),
    { completed: 0, total: 0 },
  );
}
