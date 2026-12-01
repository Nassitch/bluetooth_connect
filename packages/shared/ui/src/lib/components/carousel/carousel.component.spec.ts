import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CarouselComponent } from './carousel.component';
import { CarouselSlide } from '../../models/carousel-slide.interface';

describe('CarouselComponent', () => {
  let component: CarouselComponent;
  let fixture: ComponentFixture<CarouselComponent>;

  const slides: CarouselSlide[] = [
    { step: 1, title: 'Création du dossier.', image: '/assets/img/a.webp' },
    { step: 2, title: 'Vérification.', image: '/assets/img/b.webp', description: 'Détail.' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarouselComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CarouselComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('slides', slides);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render one slide per item with its controls', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('figure').length).toBe(2);
    expect(element.querySelectorAll('button[aria-label^="Étape"]').length).toBe(2);
    expect(element.querySelectorAll('ui-button').length).toBe(1);
  });

  it('should stack the inactive slides behind the active one', () => {
    const groups: NodeListOf<HTMLElement> =
      fixture.nativeElement.querySelectorAll('[role="group"]');
    expect(groups[0].inert).toBe(false);
    expect(groups[1].inert).toBe(true);
    expect(Number(groups[0].style.zIndex)).toBeGreaterThan(Number(groups[1].style.zIndex));
  });

  it('should place the neighbours beside the active slide in peek mode', async () => {
    fixture.componentRef.setInput('displayMode', 'peek');
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    const groups: NodeListOf<HTMLElement> = element.querySelectorAll('[role="group"]');
    expect(element.querySelector('[role="region"]')?.className).toContain('overflow-x-clip');
    expect(groups[1].inert).toBe(true);
    expect(groups[1].style.transform).toContain('97%');
  });

  it('should render linked horizontal slides with their badge and details', async () => {
    fixture.componentRef.setInput('orientation', 'horizontal');
    fixture.componentRef.setInput('slides', [
      {
        title: 'Guide.',
        image: '/assets/img/c.webp',
        imageAlt: 'Couverture.',
        link: '/guides/guide',
        badge: 'Thème',
        details: [{ icon: 'clock', text: '3 min lecture' }],
      },
    ]);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/guides/guide');
    expect(element.querySelector('img')?.alt).toBe('Couverture.');
    expect(element.querySelector('ui-badge')).not.toBeNull();
    expect(element.querySelector('figcaption')?.textContent).toContain('3 min lecture');
    expect(element.querySelector('.aspect-video')).not.toBeNull();
  });

  it('should keep the dots but hide the play/pause button when disabled', async () => {
    fixture.componentRef.setInput('showPlayPause', false);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('button[aria-label^="Étape"]').length).toBe(2);
    expect(element.querySelector('ui-button')).toBeNull();
  });

  it('should hide the controls for a single slide', async () => {
    fixture.componentRef.setInput('slides', [slides[0]]);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('figure').length).toBe(1);
    expect(element.querySelector('ui-button')).toBeNull();
  });
});
