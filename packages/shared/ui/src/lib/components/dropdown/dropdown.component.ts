import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DOCUMENT,
  inject,
  ElementRef,
  Injector,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  signal,
  Signal,
  untracked,
  viewChild,
  WritableSignal,
} from '@angular/core';

import { IconComponent } from '../icon/icon.component';
import { DROPDOWN_MENU_GAP } from '../../constants/dropdown.constant';
import { isListNavigationKey, nextListIndex } from '../../utils/list-navigation.util';
import { listenWhile } from '../../utils/listen-while.util';
import { uniqueId } from '../../utils/unique-id.util';

export interface DropdownOption {
  label: string;
  value: string | number;
  icon?: string;
  disabled?: boolean;
  separator?: boolean;
  danger?: boolean;
  warning?: boolean;
  action?: () => void;
}

@Component({
  selector: 'ui-dropdown',
  imports: [IconComponent],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.css',
  host: {
    '(keydown.escape)': 'onEscapeKey($event)',
  },
})
export class DropdownComponent {
  public placeholder: InputSignal<string> = input<string>('');
  public options: InputSignal<DropdownOption[]> = input<DropdownOption[]>([]);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public selectedValue: InputSignal<string | number | null> = input<string | number | null>(null);
  public compact: InputSignal<boolean> = input<boolean>(false);
  public triggerIcon: InputSignal<string> = input<string>('more-vertical');
  public round: InputSignal<boolean> = input<boolean>(false);
  public ariaLabel: InputSignal<string | undefined> = input<string | undefined>(undefined);

  public optionSelected: OutputEmitterRef<DropdownOption> = output<DropdownOption>();
  public toggled: OutputEmitterRef<boolean> = output<boolean>();

  private isOpen: WritableSignal<boolean> = signal(false);
  private readonly document: Document = inject<Document>(DOCUMENT);
  private readonly injector: Injector = inject<Injector>(Injector);
  private readonly elementRef: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger: Signal<ElementRef<HTMLButtonElement>> =
    viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menu: Signal<ElementRef<HTMLDivElement> | undefined> =
    viewChild<ElementRef<HTMLDivElement>>('menu');

  protected readonly menuId: string = uniqueId('ui-dropdown-menu');
  protected readonly alignEnd: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly openUp: WritableSignal<boolean> = signal<boolean>(false);
  protected readonly menuTop: WritableSignal<number> = signal<number>(0);
  protected readonly menuLeft: WritableSignal<number> = signal<number>(0);

  constructor() {
    afterRenderEffect((): void => {
      const menu: HTMLDivElement | undefined = this.menu()?.nativeElement;
      if (menu) untracked((): void => this._placeMenu(menu));
    });
    listenWhile(this.isOpen, (): Document => this.document, {
      click: (event: Event): void => this.onDocumentClick(event),
    });
    listenWhile(this.isOpen, (): Window | null => this.document.defaultView, {
      scroll: (): void => this.closeDropdown(),
      resize: (): void => this.closeDropdown(),
    });
  }

  protected selectedOption: Signal<DropdownOption | null> = computed((): null | DropdownOption => {
    const value: string | number | null = this.selectedValue();
    if (value === null) return null;
    return this.options().find((option: DropdownOption): boolean => option.value === value) ?? null;
  });

  protected displayText: Signal<string> = computed((): string => {
    const selected: DropdownOption | null = this.selectedOption();
    return selected ? selected.label : this.placeholder();
  });

  protected dropdownOpen: Signal<boolean> = computed((): boolean => this.isOpen());

  protected dropdownClasses: Signal<string> = computed((): string => {
    const baseClasses = 'dropdown-btn flex items-center';

    if (this.compact()) {
      const shape: string = this.round() ? ' dropdown-btn-round' : '';
      return `${baseClasses} dropdown-btn-compact justify-center w-8 h-8 p-0${shape}`;
    }

    return `${baseClasses} gap-2 `;
  });

  protected toggleDropdown(): void {
    if (this.isOpen()) {
      this.closeDropdown();
      return;
    }
    this.openDropdown('ArrowDown');
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }
    event.preventDefault();
    this.openDropdown(event.key);
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    if (event.key === 'Tab') {
      this.closeDropdown();
      return;
    }
    if (!isListNavigationKey(event.key)) {
      return;
    }
    event.preventDefault();
    const items: HTMLButtonElement[] = this._menuItems();
    const current: number = items.indexOf(this.document.activeElement as HTMLButtonElement);
    items[nextListIndex(event.key, current, items.length)]?.focus();
  }

  protected selectOption(option: DropdownOption): void {
    if (option.disabled) return;
    this.closeDropdown();
    if (option.action) {
      option.action();
    }
    this.optionSelected.emit(option);
  }

  protected closeDropdown(): void {
    if (!this.isOpen()) {
      return;
    }
    const focusInside: boolean =
      this.menu()?.nativeElement.contains(this.document.activeElement) ?? false;
    this._setOpen(false);
    if (focusInside) {
      this.trigger().nativeElement.focus();
    }
  }

  protected onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }

  protected onEscapeKey(event: Event): void {
    if (!this.isOpen()) {
      return;
    }
    event.stopPropagation();
    this.closeDropdown();
  }

  private openDropdown(key: string): void {
    if (this.disabled()) return;
    this.alignEnd.set(false);
    this.openUp.set(false);
    this.menuTop.set(0);
    this.menuLeft.set(0);
    this._setOpen(true);
    afterNextRender(
      {
        write: (): void => {
          const items: HTMLButtonElement[] = this._menuItems();
          items[nextListIndex(key, -1, items.length)]?.focus({ preventScroll: true });
        },
      },
      { injector: this.injector }
    );
  }

  private _setOpen(open: boolean): void {
    this.isOpen.set(open);
    this.toggled.emit(open);
  }

  private _menuItems(): HTMLButtonElement[] {
    return Array.from(
      this.menu()?.nativeElement.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not([disabled])'
      ) ?? []
    );
  }

  private _placeMenu(menu: HTMLDivElement): void {
    const menuRect: DOMRect = menu.getBoundingClientRect();
    const triggerRect: DOMRect = this.trigger().nativeElement.getBoundingClientRect();
    const viewport: HTMLElement = this.document.documentElement;
    const width: number = menu.offsetWidth;
    const height: number = menu.offsetHeight;
    const below: number = triggerRect.bottom + DROPDOWN_MENU_GAP;
    const above: number = triggerRect.top - DROPDOWN_MENU_GAP - height;

    const alignEnd: boolean =
      triggerRect.left + width > viewport.clientWidth && triggerRect.right - width >= 0;
    const openUp: boolean = below + height > viewport.clientHeight && above >= 0;

    this.alignEnd.set(alignEnd);
    this.openUp.set(openUp);
    this.menuLeft.set(
      (alignEnd ? triggerRect.right - width : triggerRect.left) - (menuRect.left - this.menuLeft())
    );
    this.menuTop.set((openUp ? above : below) - (menuRect.top - this.menuTop()));
  }
}
