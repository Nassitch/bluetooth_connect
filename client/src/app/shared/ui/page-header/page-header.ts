import { Component, InputSignal, input } from '@angular/core';

@Component({
  selector: 'bc-page-header',
  templateUrl: './page-header.html',
  styleUrl: './page-header.css',
  host: { class: 'flex flex-wrap items-end justify-between gap-4' },
})
export class PageHeader {
  public readonly title: InputSignal<string> = input.required<string>();
  public readonly subtitle: InputSignal<string> = input<string>('');
}
