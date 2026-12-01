import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopoverComponent } from './popover.component';

describe('PopoverComponent', () => {
  let component: PopoverComponent;
  let fixture: ComponentFixture<PopoverComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PopoverComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PopoverComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should align the bubble on the right edge of the trigger when align is end', () => {
    fixture.componentRef.setInput('align', 'end');
    fixture.componentRef.setInput('position', 'top');
    component.open();
    fixture.detectChanges();
    const bubble: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      '.popover-container > div.absolute'
    );
    expect(bubble?.classList.contains('right-0')).toBe(true);
    expect(bubble?.classList.contains('bottom-full')).toBe(true);
  });

  it('should render the bubble in the top layer with fixed coordinates in overlay mode', async () => {
    fixture.componentRef.setInput('overlay', true);
    component.open();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const bubble: HTMLElement | null = (fixture.nativeElement as HTMLElement).querySelector(
      '.popover-container > div.fixed'
    );
    expect(bubble?.getAttribute('popover')).toBe('manual');
    expect(bubble?.classList.contains('absolute')).toBe(false);
    expect(bubble?.style.top).not.toBe('');
  });
});

@Component({
  imports: [PopoverComponent],
  template: `
    <ui-popover id="click-popover" [text]="'Détail'">
      <button popover-trigger type="button">Ouvrir</button>
    </ui-popover>
    <ui-popover id="hover-popover" [trigger]="'hover'" [text]="'Aide'">
      <button popover-trigger type="button">Info</button>
    </ui-popover>
  `,
})
class PopoverHostComponent {}

describe('PopoverComponent accessibility', () => {
  let fixture: ComponentFixture<PopoverHostComponent>;

  const triggerOf = (id: string): HTMLButtonElement =>
    fixture.nativeElement.querySelector(`#${id} [popover-trigger]`) as HTMLButtonElement;
  const panelOf = (id: string): HTMLElement | null =>
    fixture.nativeElement.querySelector(`#${id} [role]`);
  const settle = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PopoverHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(PopoverHostComponent);
    await settle();
  });

  it('should link a click popover to its trigger and close it from another popover', async () => {
    triggerOf('click-popover').click();
    await settle();
    expect(triggerOf('click-popover').getAttribute('aria-expanded')).toBe('true');
    expect(triggerOf('click-popover').getAttribute('aria-controls')).toBe(
      panelOf('click-popover')?.id ?? ''
    );

    triggerOf('hover-popover').click();
    await settle();
    expect(panelOf('click-popover')).toBeNull();
    expect(triggerOf('click-popover').getAttribute('aria-expanded')).toBe('false');
  });

  it('should open a hover popover on keyboard focus and describe its trigger', async () => {
    spyOn(triggerOf('hover-popover'), 'matches').and.returnValue(true);

    triggerOf('hover-popover').dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await settle();

    expect(panelOf('hover-popover')?.getAttribute('role')).toBe('tooltip');
    expect(triggerOf('hover-popover').getAttribute('aria-describedby')).toBe(
      panelOf('hover-popover')?.id ?? ''
    );
  });

  it('should close on escape and give the focus back to its trigger', async () => {
    triggerOf('click-popover').click();
    await settle();
    triggerOf('click-popover').focus();

    triggerOf('click-popover').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await settle();

    expect(panelOf('click-popover')).toBeNull();
    expect(document.activeElement).toBe(triggerOf('click-popover'));
  });
});
