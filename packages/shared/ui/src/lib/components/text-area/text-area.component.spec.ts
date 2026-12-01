import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextAreaComponent } from './text-area.component';

describe('TextAreaComponent', () => {
  let component: TextAreaComponent;
  let fixture: ComponentFixture<TextAreaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TextAreaComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TextAreaComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Message');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('auto resize', () => {
    const textarea = (f: ComponentFixture<TextAreaComponent>): HTMLTextAreaElement =>
      f.nativeElement.querySelector('textarea') as HTMLTextAreaElement;

    it('should size the field with css when the browser supports it', () => {
      fixture.componentRef.setInput('autoResize', true);
      fixture.detectChanges();

      expect(textarea(fixture).classList).toContain('field-sizing-content');
    });

    it('should write a value without scheduling a timer', () => {
      fixture.componentRef.setInput('autoResize', true);
      fixture.detectChanges();
      const timer: jasmine.Spy = spyOn(window, 'setTimeout').and.callThrough();

      component.writeValue('First line');
      fixture.detectChanges();

      expect(timer).not.toHaveBeenCalled();
      expect(textarea(fixture).value).toBe('First line');
    });

    it('should fall back to measuring the content after render when field-sizing is missing', async () => {
      spyOn(CSS, 'supports').and.returnValue(false);
      const fallback: ComponentFixture<TextAreaComponent> = TestBed.createComponent(TextAreaComponent);
      fallback.componentRef.setInput('label', 'Message');
      fallback.componentRef.setInput('autoResize', true);
      fallback.detectChanges();

      fallback.componentInstance.writeValue('One\nTwo\nThree\nFour\nFive\nSix');
      fallback.detectChanges();
      await fallback.whenStable();

      expect(textarea(fallback).style.height).toBe(`${textarea(fallback).scrollHeight}px`);
    });
  });
});
