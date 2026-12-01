import { Component, signal, WritableSignal, viewChild, inject, Signal } from '@angular/core';
import {
  AccordionComponent,
  AccordionItem,
  AvatarComponent,
  BadgeComponent,
  BentoCardComponent,
  Breadcrumb,
  BreadcrumbsComponent,
  ButtonComponent,
  CalendarComponent,
  CheckBoxComponent,
  ChoiceCardComponent,
  ConfirmDialogComponent,
  DataTableColumn,
  DataTableComponent,
  DialogComponent,
  DropdownComponent,
  DropdownOption,
  EmptyStateComponent,
  ICON_SIZE_MAP,
  IconComponent,
  InputComponent,
  InputNumberComponent,
  PaginationComponent,
  PinComponent,
  PopoverComponent,
  RadioComponent,
  SelectComponent,
  SizeType,
  SkeletonDirective,
  SpinnerComponent,
  Step,
  StepperComponent,
  Tab,
  TabsComponent,
  TextAreaComponent,
  ToastService,
  ToggleButtonComponent,
  ToggleOption,
  UploadComponent,
} from '@crepuscule/ui';
import { PaginationMeta } from '@crepuscule/core';
import usersData from '../../data/users.json';
import tableColumnsData from '../../data/table-columns.json';
import tabsData from '../../data/tabs.json';
import accordionItemsData from '../../data/accordion-items.json';
import stepsData from '../../data/steps.json';
import selectOptionsData from '../../data/select-options.json';
import sizesData from '../../data/sizes.json';
import dropdownOptionsData from '../../data/dropdown-options.json';
import toggleOptions1Data from '../../data/toggle-options-1.json';
import toggleOptions2Data from '../../data/toggle-options-2.json';
import toggleOptions3Data from '../../data/toggle-options-3.json';
import breadcrumbsLongData from '../../data/breadcrumbs-long.json';
import breadcrumbsIconsData from '../../data/breadcrumbs-icons.json';
import { DemoSize } from './models/demo-size.interface';
import { DemoUser } from './models/demo-user.interface';
import { DEMO_FILE_PROFILES, DEMO_LOADING_DELAY_MS } from '../config/showcase.constant';

@Component({
  selector: 'app-design-system',
  imports: [
    AvatarComponent,
    CalendarComponent,
    CheckBoxComponent,
    ChoiceCardComponent,
    ConfirmDialogComponent,
    DialogComponent,
    DropdownComponent,
    UploadComponent,
    IconComponent,
    InputComponent,
    InputNumberComponent,
    PaginationComponent,
    PinComponent,
    RadioComponent,
    SelectComponent,
    SpinnerComponent,
    ToggleButtonComponent,
    ButtonComponent,
    DataTableComponent,
    BreadcrumbsComponent,
    BadgeComponent,
    BentoCardComponent,
    TabsComponent,
    AccordionComponent,
    PopoverComponent,
    StepperComponent,
    EmptyStateComponent,
    TextAreaComponent,
    SkeletonDirective,
  ],
  templateUrl: './design-system.component.html',
  styleUrl: './design-system.component.css',
})
export class DesignSystemComponent {
  private readonly toastService: ToastService = inject<ToastService>(ToastService);

  protected readonly standardDialog: Signal<DialogComponent | undefined> =
    viewChild<DialogComponent>('standardDialog');
  protected readonly confirmDialog: Signal<ConfirmDialogComponent | undefined> =
    viewChild<ConfirmDialogComponent>('confirmDialog');

  public breadcrumbs: Breadcrumb[] = [
    { label: 'Composants', url: '/' },
    { label: 'Design System' },
  ];

  public breadcrumbsLong: Breadcrumb[] = breadcrumbsLongData;

  public breadcrumbsIcons: Breadcrumb[] = breadcrumbsIconsData;

  public tableData: DemoUser[] = usersData as DemoUser[];

  public tableColumns: DataTableColumn<DemoUser>[] = tableColumnsData as DataTableColumn<DemoUser>[];

  public tabs: Tab[] = tabsData as Tab[];

  public accordionItems: AccordionItem[] = accordionItemsData as AccordionItem[];

  public steps: Step[] = stepsData as Step[];

  protected readonly uploadDemoProfiles: typeof DEMO_FILE_PROFILES = DEMO_FILE_PROFILES;

  public activeTab: WritableSignal<string> = signal<string>('tab1');
  public isLoading: WritableSignal<boolean> = signal<boolean>(false);
  public isLoadingButton: WritableSignal<boolean> = signal<boolean>(false);

  public selectOptions: string[] = selectOptionsData;

  public sizes: DemoSize[] = sizesData as DemoSize[];

  public iconSizes: SizeType[] = [...ICON_SIZE_MAP.keys()];

  public shortSelectOptions: string[] = selectOptionsData;

  public dropdownOptions: DropdownOption[] = dropdownOptionsData as DropdownOption[];

  public paginationMeta: PaginationMeta = {
    page: 1,
    limit: 10,
    total: 100,
    totalPages: 10,
    hasNext: true,
    hasPrevious: false,
  };

  public toggleOptions1: ToggleOption[] = toggleOptions1Data as ToggleOption[];

  public toggleOptions2: ToggleOption[] = toggleOptions2Data as ToggleOption[];

  public toggleOptions3: ToggleOption[] = toggleOptions3Data as ToggleOption[];

  public onTabChange(tabId: string): void {
    this.activeTab.set(tabId);
  }

  public onEmptyStateAction(): void {
    this.isLoading.set(true);
    setTimeout((): void => {
      this.isLoading.set(false);
    }, DEMO_LOADING_DELAY_MS);
  }

  public openStandardDialog(): void {
    this.standardDialog()?.show();
  }

  public openConfirmDialog(): void {
    this.confirmDialog()?.show();
  }

  public handleConfirm(): void {
    this.toastService.success('Action confirmée avec succès !');
  }

  public showSuccessToast(): void {
    this.toastService.success('Opération réussie !');
  }

  public showErrorToast(): void {
    this.toastService.error('Une erreur est survenue.');
  }

  public showWarningToast(): void {
    this.toastService.warning('Attention, vérifiez vos données.');
  }

  public showInfoToast(): void {
    this.toastService.info('Information importante.');
  }

  public onPageSizeChange(size: number): void {
    this.paginationMeta.limit = size;
  }

  public onLoadingButton(): void {
    this.isLoadingButton.set(true);
  }
}
