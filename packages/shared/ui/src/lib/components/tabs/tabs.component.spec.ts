import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TabsComponent } from './tabs.component';
import { Tab } from '../../models/tabs.interface';

const TABS: Tab[] = [
  { id: 'first', label: 'First', icon: 'home' },
  { id: 'second', label: 'Second', disabled: true },
  { id: 'third', label: 'Third' },
];

describe('TabsComponent', () => {
  let component: TabsComponent;
  let fixture: ComponentFixture<TabsComponent>;
  let changes: string[];

  const root = (): HTMLElement => fixture.nativeElement;
  const tabs = (): HTMLButtonElement[] => Array.from(root().querySelectorAll('[role="tab"]'));
  const press = (key: string): KeyboardEvent => {
    const event: KeyboardEvent = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    tabs()[0].dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TabsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('tabs', TABS);
    changes = [];
    component.tabChange.subscribe((id: string): void => {
      changes.push(id);
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the tabs pattern', () => {
    const panel: HTMLElement = root().querySelector('[role="tabpanel"]') as HTMLElement;

    expect(root().querySelector('[role="tablist"]')).not.toBeNull();
    expect(tabs().length).toBe(3);
    tabs().forEach((tab: HTMLButtonElement): void => {
      expect(tab.getAttribute('aria-controls')).toBe(panel.id);
    });
  });

  it('should keep a single tab stop on the first enabled tab when nothing is active', () => {
    expect(tabs().map((tab: HTMLButtonElement): string | null => tab.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
    ]);
  });

  it('should select the active tab and label the panel with it', () => {
    fixture.componentRef.setInput('activeTabId', 'third');
    fixture.detectChanges();

    const panel: HTMLElement = root().querySelector('[role="tabpanel"]') as HTMLElement;
    expect(tabs()[2].getAttribute('aria-selected')).toBe('true');
    expect(tabs()[0].getAttribute('aria-selected')).toBe('false');
    expect(tabs()[2].getAttribute('tabindex')).toBe('0');
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs()[2].id);
  });

  it('should move with the arrows, skip disabled tabs and wrap around', () => {
    expect(press('ArrowRight').defaultPrevented).toBeTrue();
    expect(changes).toEqual(['third']);
    expect(document.activeElement).toBe(tabs()[2]);

    press('ArrowRight');
    expect(changes).toEqual(['third', 'first']);

    press('ArrowLeft');
    expect(changes).toEqual(['third', 'first', 'third']);
  });

  it('should jump to the first and last tabs', () => {
    press('End');
    press('Home');

    expect(changes).toEqual(['third', 'first']);
  });

  it('should ignore other keys', () => {
    expect(press('ArrowDown').defaultPrevented).toBeFalse();
    expect(changes).toEqual([]);
  });

  it('should render tab icons from the sprite', () => {
    expect(tabs()[0].querySelector('ui-icon')).not.toBeNull();
    expect(root().querySelector('i')).toBeNull();
  });
});
