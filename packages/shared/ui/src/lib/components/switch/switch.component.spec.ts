import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SwitchComponent } from './switch.component';

describe('SwitchComponent', () => {
  let component: SwitchComponent;
  let fixture: ComponentFixture<SwitchComponent>;
  let button: HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SwitchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SwitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle and notify the form control on click', () => {
    const onChange: jasmine.Spy = jasmine.createSpy('onChange');
    component.registerOnChange(onChange);

    button.click();
    fixture.detectChanges();

    expect(onChange).toHaveBeenCalledWith(true);
    expect(button.getAttribute('aria-checked')).toBe('true');
  });

  it('should ignore clicks when disabled', () => {
    const onChange: jasmine.Spy = jasmine.createSpy('onChange');
    component.registerOnChange(onChange);
    component.writeValue(true);
    component.setDisabledState(true);
    fixture.detectChanges();

    button.click();

    expect(onChange).not.toHaveBeenCalled();
    expect(button.disabled).toBeTrue();
  });
});
