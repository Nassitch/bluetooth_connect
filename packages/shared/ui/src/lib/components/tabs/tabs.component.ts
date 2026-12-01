import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
  signal,
  viewChildren,
  WritableSignal,
} from '@angular/core';
import { Tab } from '../../models/tabs.interface';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';
import { IconComponent } from '../icon/icon.component';
import { HORIZONTAL_LIST_KEYS } from '../../constants/list-navigation.constant';
import {
  TABS_ACTIVE_CLASSES,
  TABS_DISABLED_CLASSES,
  TABS_ENABLED_CLASSES,
  TABS_IDLE_CLASSES,
  TABS_TAB_CLASSES,
} from '../../constants/tabs.constant';
import { nextListIndex } from '../../utils/list-navigation.util';
import { uniqueId } from '../../utils/unique-id.util';

@Component({
  selector: 'ui-tabs',
  imports: [IconComponent],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.css',
})
export class TabsComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public tabs: InputSignal<Tab[]> = input.required<Tab[]>();
  public activeTabId: InputSignal<string | undefined> = input<string>();

  public tabChange: OutputEmitterRef<string> = output<string>();

  protected readonly baseId: string = uniqueId('ui-tabs');
  protected readonly panelId: string = `${this.baseId}-panel`;
  protected readonly tabClasses: string = TABS_TAB_CLASSES;
  protected readonly activeClasses: string = TABS_ACTIVE_CLASSES;
  protected readonly idleClasses: string = TABS_IDLE_CLASSES;
  protected readonly disabledClasses: string = TABS_DISABLED_CLASSES;
  protected readonly enabledClasses: string = TABS_ENABLED_CLASSES;

  private readonly selectedTab: WritableSignal<string> = signal<string>('');
  private readonly tabButtons: Signal<readonly ElementRef<HTMLButtonElement>[]> =
    viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  protected readonly activeId: Signal<string> = computed(
    (): string => this.activeTabId() || this.selectedTab()
  );

  protected readonly activeIndex: Signal<number> = computed((): number =>
    this.tabs().findIndex((tab: Tab): boolean => tab.id === this.activeId())
  );

  private readonly enabledTabs: Signal<Tab[]> = computed((): Tab[] =>
    this.tabs().filter((tab: Tab): boolean => !tab.disabled)
  );

  protected readonly tabStopId: Signal<string | undefined> = computed(
    (): string | undefined =>
      this.enabledTabs().find((tab: Tab): boolean => tab.id === this.activeId())?.id ??
      this.enabledTabs()[0]?.id
  );

  public isActive(tabId: string): boolean {
    return this.activeId() === tabId;
  }

  public selectTab(tabId: string, disabled?: boolean): void {
    if (disabled) {
      return;
    }

    this.selectedTab.set(tabId);
    this.tabChange.emit(tabId);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const key: string | undefined = HORIZONTAL_LIST_KEYS[event.key];
    const enabled: Tab[] = this.enabledTabs();
    if (!key || enabled.length === 0) {
      return;
    }
    event.preventDefault();
    const current: number = enabled.findIndex((tab: Tab): boolean => tab.id === this.tabStopId());
    const next: Tab = enabled[nextListIndex(key, current, enabled.length)];
    this.selectTab(next.id);
    this.tabButtons()[this.tabs().indexOf(next)]?.nativeElement.focus();
  }
}
