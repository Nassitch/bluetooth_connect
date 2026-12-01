import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FadeInDirective } from './fade-in.directive';
import { FADE_IN_DURATION_MS } from '../constants/fade-in.constant';

@Component({
  imports: [FadeInDirective],
  template: `<p [uiFadeIn]="400">Texte</p>
    <div [uiFadeIn]="0" [fadeVariant]="'up'">Bouton</div>
    <section [uiFadeIn]="0" [fadeVariant]="'down'">Avis</section>
    <article [uiFadeIn]="0" [fadeVariant]="'blur'">Illustration</article>`,
})
class FadeInHostComponent {}

describe('FadeInDirective', () => {
  let fixture: ComponentFixture<FadeInHostComponent>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FadeInHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FadeInHostComponent);
    await fixture.whenStable();
    host = fixture.nativeElement.querySelector('p');
  });

  it('should apply the fade-in animation class', () => {
    expect(host.classList).toContain('fade-in-reveal');
  });

  it('should bind the delay and the default duration', () => {
    expect(host.style.animationDelay).toBe('400ms');
    expect(host.style.animationDuration).toBe(`${FADE_IN_DURATION_MS}ms`);
  });

  it('should switch to the fade-up animation for the up variant', () => {
    const up: HTMLElement = fixture.nativeElement.querySelector('div');
    expect(up.classList).toContain('fade-up-reveal');
    expect(up.classList).not.toContain('fade-in-reveal');
  });

  it('should switch to the fade-down animation for the down variant', () => {
    const down: HTMLElement = fixture.nativeElement.querySelector('section');
    expect(down.classList).toContain('fade-down-reveal');
    expect(down.classList).not.toContain('fade-up-reveal');
  });

  it('should switch to the blur animation for the blur variant', () => {
    const blur: HTMLElement = fixture.nativeElement.querySelector('article');
    expect(blur.classList).toContain('fade-blur-reveal');
    expect(blur.classList).not.toContain('fade-in-reveal');
  });
});
