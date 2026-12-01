import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BentoCardComponent } from './bento-card.component';

describe('BentoCardComponent', () => {
  let component: BentoCardComponent;
  let fixture: ComponentFixture<BentoCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BentoCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BentoCardComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title', async () => {
    fixture.componentRef.setInput('title', 'Membres');
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h3')?.textContent).toContain('Membres');
  });

  it('should render the dropdown only when options are provided', async () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('ui-dropdown')).toBeNull();

    fixture.componentRef.setInput('options', [{ label: 'Modifier', value: 'edit' }]);
    await fixture.whenStable();

    expect(element.querySelector('ui-dropdown')).not.toBeNull();
  });

  it('should add the title margin only when the size is large', async () => {
    fixture.componentRef.setInput('title', 'Membres');
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h3')?.classList).toContain('mb-4');

    fixture.componentRef.setInput('size', 's');
    await fixture.whenStable();

    expect(element.querySelector('h3')?.classList).not.toContain('mb-4');
  });

  it('should render the button in place of the dropdown', async () => {
    fixture.componentRef.setInput('options', [{ label: 'Modifier', value: 'edit' }]);
    fixture.componentRef.setInput('button', { label: 'Ajouter' });
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('ui-button')).not.toBeNull();
    expect(element.querySelector('ui-dropdown')).toBeNull();
  });

  it('should emit buttonClicked when the button is clicked', async () => {
    let clicked: boolean = false;
    component.buttonClicked.subscribe((): void => {
      clicked = true;
    });
    fixture.componentRef.setInput('button', { label: 'Ajouter' });
    await fixture.whenStable();

    (fixture.nativeElement.querySelector('ui-button') as HTMLElement).click();

    expect(clicked).toBe(true);
  });

  it('should switch to the background surface when inset', async () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.classList).toContain('bg-(--background-light)');

    fixture.componentRef.setInput('inset', true);
    await fixture.whenStable();

    expect(element.classList).toContain('bg-(--background)');
    expect(element.classList).not.toContain('bg-(--background-light)');
  });

  it('should space the content blocks only in table mode', async () => {
    const content = (): HTMLElement | null =>
      fixture.nativeElement.querySelector('div.flex-col.flex-1');
    expect(content()?.classList).not.toContain('gap-6');

    fixture.componentRef.setInput('table', true);
    await fixture.whenStable();

    expect(content()?.classList).toContain('gap-6');
  });
});
