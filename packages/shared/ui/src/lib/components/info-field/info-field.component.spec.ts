import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfoFieldComponent } from './info-field.component';

describe('InfoFieldComponent', () => {
  let fixture: ComponentFixture<InfoFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoFieldComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoFieldComponent);
    fixture.componentRef.setInput('label', 'E-mail');
  });

  it('should render the label and the value', () => {
    fixture.componentRef.setInput('value', 'camille@example.com');
    fixture.detectChanges();
    const text: string = fixture.nativeElement.textContent;

    expect(text).toContain('E-mail');
    expect(text).toContain('camille@example.com');
  });

  it('should render a dash when the value is missing', () => {
    fixture.componentRef.setInput('value', null);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('—');
  });
});
