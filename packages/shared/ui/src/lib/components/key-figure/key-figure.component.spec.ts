import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KeyFigureComponent } from './key-figure.component';

describe('KeyFigureComponent', () => {
  let component: KeyFigureComponent;
  let fixture: ComponentFixture<KeyFigureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KeyFigureComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(KeyFigureComponent);
    fixture.componentRef.setInput('label', 'Membres');
    fixture.componentRef.setInput('value', 3);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the label and the value', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toContain('Membres');
    expect(element.textContent).toContain('3');
  });

  it('should render the info tooltip only when info is provided', async () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('ui-info-tooltip')).toBeNull();

    fixture.componentRef.setInput('info', 'Comptes rattachés à l’entreprise');
    await fixture.whenStable();

    expect(element.querySelector('ui-info-tooltip')).not.toBeNull();
  });

  it('should render the icon only when provided', async () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('ui-icon')).toBeNull();

    fixture.componentRef.setInput('icon', 'flash');
    await fixture.whenStable();

    expect(element.querySelector('ui-icon')).not.toBeNull();
  });
});
