import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RevealDirective } from './reveal.directive';
import { RevealItemDirective } from './reveal-item.directive';

@Component({
  imports: [RevealDirective, RevealItemDirective],
  template: `<div [uiReveal]="true"><div [uiRevealItem]="0"></div></div>`,
})
class RevealItemHostComponent {}

describe('RevealItemDirective', () => {
  let fixture: ComponentFixture<RevealItemHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RevealItemHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RevealItemHostComponent);
    fixture.detectChanges();
  });

  it('should create an instance', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
