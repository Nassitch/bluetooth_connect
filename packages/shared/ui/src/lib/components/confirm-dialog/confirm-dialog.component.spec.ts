import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let component: ConfirmDialogComponent;
  let fixture: ComponentFixture<ConfirmDialogComponent>;

  const dialog = (): HTMLElement | null => document.body.querySelector('[role="alertdialog"]');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Supprimer le fichier ?');
    fixture.componentRef.setInput('message', 'Cette action est définitive.');
    fixture.detectChanges();
  });

  afterEach(() => component.hide());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be announced as an alert dialog named by its title and message', async () => {
    component.show();
    await fixture.whenStable();

    const title: HTMLElement | null = document.getElementById(
      dialog()?.getAttribute('aria-labelledby') ?? ''
    );
    const message: HTMLElement | null = document.getElementById(
      dialog()?.getAttribute('aria-describedby') ?? ''
    );
    expect(dialog()?.getAttribute('aria-modal')).toBe('true');
    expect(title?.textContent).toContain('Supprimer le fichier ?');
    expect(message?.textContent).toContain('Cette action est définitive.');
  });

  it('should take the focus, lock the scroll and give both back when answered', async () => {
    const opener: HTMLButtonElement = document.body.appendChild(document.createElement('button'));
    opener.focus();

    component.show();
    await fixture.whenStable();
    expect(document.activeElement).toBe(dialog());
    expect(document.body.style.overflow).toBe('hidden');

    component.hide();
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });

  it('should close on escape from inside the dialog', async () => {
    component.show();
    await fixture.whenStable();

    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(component.isVisible()).toBeFalse();
  });
});
