import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CountBubbleComponent } from './count-bubble.component';
import { CountBubbleItem } from '../../models/count-bubble-item.interface';

describe('CountBubbleComponent', () => {
  let fixture: ComponentFixture<CountBubbleComponent>;
  let component: CountBubbleComponent;

  const items = (total: number): CountBubbleItem[] =>
    Array.from({ length: total }, (_: unknown, index: number): CountBubbleItem => ({
      label: `Projet ${index + 1}`,
    }));

  const bubbles = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('[aria-hidden="true"]'));

  const render = async (total: number): Promise<void> => {
    fixture.componentRef.setInput('items', items(total));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CountBubbleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CountBubbleComponent);
    component = fixture.componentInstance;
    await render(3);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should stack three bubbles without count when there are three items', () => {
    expect(bubbles().length).toBe(3);
    expect(bubbles()[0].textContent?.trim()).toBe('P');
  });

  it('should add a count of the remaining items beyond three', async () => {
    await render(4);
    expect(bubbles().length).toBe(4);
    expect(bubbles()[3].textContent?.trim()).toBe('+1');

    await render(10);
    expect(bubbles().length).toBe(4);
    expect(bubbles()[3].textContent?.trim()).toBe('+7');
  });

  it('should expose every label as accessible label', async () => {
    await render(4);
    const host: HTMLElement | null = fixture.nativeElement.querySelector('[tabindex="0"]');
    expect(host?.getAttribute('aria-label')).toBe('Projet 1, Projet 2, Projet 3, Projet 4');
  });
});
