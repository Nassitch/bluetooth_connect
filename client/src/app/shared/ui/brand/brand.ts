import { Component } from '@angular/core';

import { APPLICATION_TITLE } from '../../../app.constants';

@Component({
  selector: 'bc-brand',
  templateUrl: './brand.html',
  styleUrl: './brand.css',
  host: { class: 'flex items-center gap-3' },
})
export class Brand {
  protected readonly title: string = APPLICATION_TITLE;
}
