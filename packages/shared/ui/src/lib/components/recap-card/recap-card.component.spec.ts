import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { RecapCardComponent } from './recap-card.component';

describe('RecapCardComponent', () => {
  let component: RecapCardComponent;
  let fixture: ComponentFixture<RecapCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecapCardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(RecapCardComponent);
    fixture.componentRef.setInput('title', 'Terrain');
    fixture.componentRef.setInput('icon', 'location');
    fixture.componentRef.setInput('items', [
      { label: 'Adresse', value: '12 rue des Lilas' },
      { label: 'Parcelle 1', value: 'AB 123' },
    ]);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title with its icon', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('h3')?.textContent).toContain('Terrain');
    expect(element.querySelector('h3 ui-icon')).not.toBeNull();
  });

  it('should render each item label and value', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('dt').length).toBe(2);
    expect(element.querySelector('dt')?.textContent).toContain('Adresse');
    expect(element.querySelector('dd')?.textContent).toContain('12 rue des Lilas');
  });

  it('should hide the edit button by default', () => {
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('ui-button')).toBeNull();
  });

  it('should emit edit when the edit button is clicked', async () => {
    const edited: jasmine.Spy = jasmine.createSpy('edit');
    component.edit.subscribe(edited);
    fixture.componentRef.setInput('editable', true);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    element.querySelector<HTMLButtonElement>('ui-button button')?.click();

    expect(edited).toHaveBeenCalledTimes(1);
  });
});
