import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextRevealComponent } from './text-reveal.component';
import { TextRevealSegment } from '../../models/text-reveal.type';

describe('TextRevealComponent', () => {
  let component: TextRevealComponent;
  let fixture: ComponentFixture<TextRevealComponent>;

  const letters = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.text-reveal-letter'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextRevealComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TextRevealComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('text', 'Bonjour le monde');
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the full text to assistive technologies', () => {
    const label: HTMLElement = fixture.nativeElement.querySelector('.sr-only');
    expect(label.textContent).toBe('Bonjour le monde');
  });

  it('should render one element per visible character', () => {
    expect(letters().map((letter: HTMLElement): string => letter.textContent ?? '')).toEqual([
      ...'Bonjourlemonde',
    ]);
  });

  it('should stagger each letter delay after the initial delay', async () => {
    fixture.componentRef.setInput('delay', 100);
    fixture.componentRef.setInput('stagger', 20);
    await fixture.whenStable();

    const delays: string[] = letters().map(
      (letter: HTMLElement): string => letter.style.animationDelay
    );
    expect(delays.slice(0, 3)).toEqual(['100ms', '120ms', '140ms']);
  });

  it('should apply the segment class to its letters and keep a continuous stagger', async () => {
    const segments: TextRevealSegment[] = [
      { text: 'Une étude de ' },
      { text: 'faisabilité.', className: 'accent' },
    ];
    fixture.componentRef.setInput('text', segments);
    await fixture.whenStable();

    const accented: HTMLElement[] = letters().filter((letter: HTMLElement): boolean =>
      letter.classList.contains('accent')
    );
    expect(accented.map((letter: HTMLElement): string => letter.textContent ?? '').join('')).toBe(
      'faisabilité.'
    );
    expect(accented[0].style.animationDelay).toBe(`${10 * component.stagger()}ms`);
  });

  it('should compute the time until the last letter settles', async () => {
    fixture.componentRef.setInput('delay', 100);
    fixture.componentRef.setInput('stagger', 20);
    fixture.componentRef.setInput('letterDuration', 500);
    await fixture.whenStable();

    expect(component.totalDuration()).toBe(100 + 13 * 20 + 500);
  });
});
