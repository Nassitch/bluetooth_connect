import {
  Component,
  computed,
  effect,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  Signal,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { ButtonComponent } from '../button/button.component';
import { SelectComponent } from '../select/select.component';
import {
  PAGINATION_WINDOW_DELTA,
  PaginationMeta,
  PaginationUtil,
} from '@crepuscule/core';
import { UiLabels } from '../../config/ui-labels.interface';
import { UI_LABELS } from '../../config/ui-labels.token';

@Component({
  selector: 'ui-pagination',
  imports: [ButtonComponent, SelectComponent, ReactiveFormsModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
})
export class PaginationComponent {
  protected readonly labels: UiLabels = inject<UiLabels>(UI_LABELS);

  public meta: InputSignal<PaginationMeta | null> = input<PaginationMeta | null>(null);
  public disabled: InputSignal<boolean> = input<boolean>(false);
  public showPageSize: InputSignal<boolean> = input<boolean>(true);
  public onlyButtons: InputSignal<boolean> = input<boolean>(false);
  public compact: InputSignal<boolean> = input<boolean>(false);
  public pageSizeOptions: InputSignal<number[]> = input<number[]>([10, 25, 50, 100]);
  public currentPageSize: InputSignal<number> = input<number>(10);

  public pageChange: OutputEmitterRef<number> = output<number>();
  public pageSizeChange: OutputEmitterRef<number> = output<number>();

  protected readonly Math: Math = Math;

  protected readonly pageSizeControl: FormControl<string> = new FormControl<string>('', {
    nonNullable: true,
  });

  protected readonly pageSizeLabels: Signal<string[]> = computed((): string[] =>
    this.pageSizeOptions().map((size: number): string => String(size))
  );

  protected readonly firstItemIndex: Signal<number> = computed((): number => {
    const paginationMeta: PaginationMeta | null = this.meta();
    return paginationMeta ? PaginationUtil.skip(paginationMeta) + 1 : 0;
  });

  protected readonly visiblePages: Signal<number[]> = computed((): number[] => {
    const paginationMeta: PaginationMeta | null = this.meta();
    return paginationMeta
      ? PaginationUtil.visiblePages(paginationMeta, PAGINATION_WINDOW_DELTA)
      : [];
  });

  constructor() {
    effect((): void => {
      this.pageSizeControl.setValue(String(this.currentPageSize()), { emitEvent: false });
    });

    effect((): void => {
      if (this.disabled()) {
        this.pageSizeControl.disable({ emitEvent: false });
      } else {
        this.pageSizeControl.enable({ emitEvent: false });
      }
    });

    this.pageSizeControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((size: string): void => this.pageSizeChange.emit(Number(size)));
  }

  protected goToPage(page: number): void {
    const paginationMeta: PaginationMeta | null = this.meta();
    if (!paginationMeta || this.disabled()) return;

    if (page >= 1 && page <= paginationMeta.totalPages && page !== paginationMeta.page) {
      this.pageChange.emit(page);
    }
  }

  protected goToFirst(): void {
    this.goToPage(1);
  }

  protected goToLast(): void {
    const paginationMeta: PaginationMeta | null = this.meta();
    if (paginationMeta) {
      this.goToPage(paginationMeta.totalPages);
    }
  }

  protected goToPrevious(): void {
    const paginationMeta: PaginationMeta | null = this.meta();
    if (paginationMeta) {
      this.goToPage(paginationMeta.page - 1);
    }
  }

  protected goToNext(): void {
    const paginationMeta: PaginationMeta | null = this.meta();
    if (paginationMeta) {
      this.goToPage(paginationMeta.page + 1);
    }
  }
}
