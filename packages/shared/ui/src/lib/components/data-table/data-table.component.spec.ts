import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataTableComponent } from './data-table.component';
import { DataTableColumn, DataTableTrackBy } from '../../models/data-table.interface';

type Row = Record<string, unknown>;

const COLUMNS: DataTableColumn<Row>[] = [
  { key: 'name', label: 'Nom', sortable: true },
  { key: 'city', label: 'Ville', cellClass: (row: Row): string => `city-${String(row['city'])}` },
];

const rowsOf = (names: string[]): Row[] =>
  names.map((name: string, index: number): Row => ({ id: index, name, city: 'Lyon' }));

describe('DataTableComponent', () => {
  let component: DataTableComponent<Row>;
  let fixture: ComponentFixture<DataTableComponent<Row>>;

  const root = (): HTMLElement => fixture.nativeElement;
  const bodyRows = (): HTMLTableRowElement[] => Array.from(root().querySelectorAll('tbody tr'));
  const nameHeader = (): HTMLTableCellElement => root().querySelectorAll('thead th')[1] as HTMLTableCellElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DataTableComponent<Row>);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('data', rowsOf(['Ana', 'Bob']));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the precomputed cell values and classes', () => {
    const cells: HTMLTableCellElement[] = Array.from(bodyRows()[0].querySelectorAll('td'));

    expect(cells[1].textContent?.trim()).toBe('Ana');
    expect(cells[2].classList).toContain('city-Lyon');
  });

  it('should keep the row elements when reloaded data share the tracked key', () => {
    const trackById: DataTableTrackBy<Row> = (row: Row): unknown => row['id'];
    fixture.componentRef.setInput('trackBy', trackById);
    fixture.detectChanges();
    const before: HTMLTableRowElement[] = bodyRows();

    fixture.componentRef.setInput('data', rowsOf(['Ana', 'Bob']));
    fixture.detectChanges();

    expect(bodyRows()[0]).toBe(before[0]);
    expect(bodyRows()[1]).toBe(before[1]);
  });

  it('should recreate the rows by default when the objects change', () => {
    const before: HTMLTableRowElement[] = bodyRows();

    fixture.componentRef.setInput('data', rowsOf(['Ana', 'Bob']));
    fixture.detectChanges();

    expect(bodyRows()[0]).not.toBe(before[0]);
  });

  it('should expose the sort state on sortable headers only', () => {
    expect(nameHeader().getAttribute('aria-sort')).toBe('none');
    expect((root().querySelectorAll('thead th')[2] as HTMLElement).hasAttribute('aria-sort')).toBeFalse();

    component.toggleSort('name');
    fixture.detectChanges();
    expect(nameHeader().getAttribute('aria-sort')).toBe('ascending');

    component.toggleSort('name');
    fixture.detectChanges();
    expect(nameHeader().getAttribute('aria-sort')).toBe('descending');
  });

  it('should name the sort button', () => {
    expect(nameHeader().querySelector('button')?.getAttribute('aria-label')).toBe('Trier par Nom');
  });

  it('should track the selection with a set', () => {
    const first: Row = component.paginatedData()[0];
    component.toggleRowSelection(first);

    expect(component.selectedSet().has(first)).toBeTrue();

    component.toggleAllSelection();
    expect(component.allSelected()).toBeTrue();

    component.toggleAllSelection();
    expect(component.selectedRows()).toEqual([]);
  });
});
