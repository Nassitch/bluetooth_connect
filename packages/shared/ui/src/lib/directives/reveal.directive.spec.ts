import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RevealDirective } from './reveal.directive';

@Component({
  imports: [RevealDirective],
  template: `<div [uiReveal]="true" #reveal="reveal"></div>`,
})
class RevealHostComponent {}

describe('RevealDirective', () => {
  let fixture: ComponentFixture<RevealHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RevealHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RevealHostComponent);
    fixture.detectChanges();
  });

  it('should create an instance', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
