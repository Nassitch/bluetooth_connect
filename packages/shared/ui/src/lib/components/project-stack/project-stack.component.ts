import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { CountBubbleComponent } from '../count-bubble/count-bubble.component';
import { CountBubbleItem } from '../../models/count-bubble-item.interface';

@Component({
  selector: 'ui-project-stack',
  imports: [CountBubbleComponent],
  templateUrl: './project-stack.component.html',
  styleUrl: './project-stack.component.css',
  host: {
    class: 'flex items-center gap-2 min-w-0',
  },
})
export class ProjectStackComponent {
  public readonly projects: InputSignal<CountBubbleItem[]> = input.required<CountBubbleItem[]>();

  protected readonly firstProject: Signal<CountBubbleItem | undefined> = computed(
    (): CountBubbleItem | undefined => this.projects()[0]
  );

  protected readonly extraProjects: Signal<CountBubbleItem[]> = computed((): CountBubbleItem[] =>
    this.projects().slice(1)
  );
}
