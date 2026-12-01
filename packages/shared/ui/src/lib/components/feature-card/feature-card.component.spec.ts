import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FEATURE_CARD_STYLE_MAP } from '../../constants/feature-card.constant';

import { FeatureCardComponent } from './feature-card.component';

describe('FeatureCardComponent', () => {
  let fixture: ComponentFixture<FeatureCardComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeatureCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FeatureCardComponent);
    fixture.componentRef.setInput('title', 'Title');
    fixture.componentRef.setInput('description', 'Description');
    fixture.componentRef.setInput('icon', 'home-solid');
    fixture.componentRef.setInput('tone', 'purple');
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  it('should render the title and the description', () => {
    expect(element.querySelector('h3')?.textContent).toContain('Title');
    expect(element.querySelector('p')?.textContent).toContain('Description');
  });

  it('should paint the card with the surface of its tone', () => {
    const surface: string = FEATURE_CARD_STYLE_MAP.get('purple')?.surface ?? '';

    expect(element.querySelector('article')?.classList).toContain(surface);
  });

  it('should hide the label and the link when none is given', () => {
    expect(element.querySelector('span.uppercase')).toBeNull();
    expect(element.querySelector('a')).toBeNull();
  });

  it('should render the label and the link when given', () => {
    fixture.componentRef.setInput('label', 'Label');
    fixture.componentRef.setInput('link', ['/', 'guides']);
    fixture.detectChanges();

    expect(element.querySelector('span.uppercase')?.textContent).toContain('Label');
    expect(element.querySelector('a')?.getAttribute('href')).toBe('/guides');
  });
});
