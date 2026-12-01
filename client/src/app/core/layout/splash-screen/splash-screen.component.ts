import { Component, InputSignal, Signal, computed, inject, input } from '@angular/core';
import { StepProgress } from '@crepuscule/core';
import { ProgressGaugeComponent, SpinnerComponent } from '@crepuscule/ui';

import { Brand } from '../../../shared/ui/brand/brand';
import { UPDATE_STAGE_MESSAGES } from '../../updater/updater.constants';
import { UpdaterService } from '../../updater/updater.service';
import { UpdatePhase } from '../../updater/updater.type';

@Component({
  selector: 'bc-splash-screen',
  imports: [Brand, ProgressGaugeComponent, SpinnerComponent],
  templateUrl: './splash-screen.component.html',
  styleUrl: './splash-screen.component.css',
})
export class SplashScreenComponent {
  protected readonly updater: UpdaterService = inject<UpdaterService>(UpdaterService);

  public readonly phase: InputSignal<UpdatePhase> = input.required<UpdatePhase>();

  protected readonly message: Signal<string> = computed((): string => UPDATE_STAGE_MESSAGES[this.phase().stage]);

  protected readonly progress: Signal<StepProgress | null> = computed((): StepProgress | null => {
    const phase: UpdatePhase = this.phase();
    return phase.stage === 'downloading' && phase.total !== null
      ? { completed: phase.downloaded, total: phase.total }
      : null;
  });
}
