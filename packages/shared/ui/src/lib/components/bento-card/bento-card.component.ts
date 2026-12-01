import {
  Component,
  computed,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

import { ButtonComponent } from '../button/button.component';
import { DropdownComponent, DropdownOption } from '../dropdown/dropdown.component';
import { BentoCardButton, BentoCardSize } from '../../models/bento-card.type';

@Component({
  imports: [NgTemplateOutlet, ButtonComponent, DropdownComponent],
  selector: 'ui-bento-card',
  templateUrl: './bento-card.component.html',
  styleUrl: './bento-card.component.css',
  host: {
    class: 'flex flex-col gap-2 rounded-(--round-s) p-6',
    '[class]': 'surfaceClass()',
  },
})
export class BentoCardComponent {
  public title: InputSignal<string | undefined> = input<string>();
  public size: InputSignal<BentoCardSize> = input<BentoCardSize>('l');
  public options: InputSignal<DropdownOption[]> = input<DropdownOption[]>([]);
  public button: InputSignal<BentoCardButton | null> = input<BentoCardButton | null>(null);
  public inset: InputSignal<boolean> = input<boolean>(false);
  public table: InputSignal<boolean> = input<boolean>(false);

  public optionSelected: OutputEmitterRef<DropdownOption> = output<DropdownOption>();
  public buttonClicked: OutputEmitterRef<void> = output<void>();

  protected readonly surfaceClass: Signal<string> = computed((): string =>
    this.inset() ? 'bg-(--background)' : 'bg-(--background-light)'
  );
}
