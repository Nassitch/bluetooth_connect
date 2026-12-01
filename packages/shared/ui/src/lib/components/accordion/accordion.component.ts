import {
  Component,
  input,
  signal,
  output,
  WritableSignal,
  OutputEmitterRef,
  InputSignal,
} from '@angular/core';
import { AccordionItem } from '../../models/accordion.interface';
import { IconComponent } from '../icon/icon.component';
import { RevealDirective } from '../../directives/reveal.directive';
import { RevealItemDirective } from '../../directives/reveal-item.directive';

@Component({
  selector: 'ui-accordion',
  imports: [IconComponent, RevealDirective, RevealItemDirective],
  templateUrl: './accordion.component.html',
  styleUrl: './accordion.component.css',
})
export class AccordionComponent {
  public items: InputSignal<AccordionItem[]> = input.required<AccordionItem[]>();
  public multiple: InputSignal<boolean> = input<boolean>(false);
  public staggered: InputSignal<boolean> = input<boolean>(false);

  private _expandedItems: WritableSignal<Set<string>> = signal<Set<string>>(new Set<string>());
  public itemToggle: OutputEmitterRef<{ id: string; expanded: boolean }> = output<{
    id: string;
    expanded: boolean;
  }>();

  public isExpanded(itemId: string): boolean {
    return this._expandedItems().has(itemId);
  }

  public toggleItem(itemId: string, disabled?: boolean): void {
    if (disabled) {
      return;
    }

    const expanded: Set<string> = this._expandedItems();
    const newExpanded: Set<string> = new Set(expanded);

    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
      this.itemToggle.emit({ id: itemId, expanded: false });
    } else {
      if (!this.multiple()) {
        newExpanded.clear();
      }
      newExpanded.add(itemId);
      this.itemToggle.emit({ id: itemId, expanded: true });
    }

    this._expandedItems.set(newExpanded);
  }
}
