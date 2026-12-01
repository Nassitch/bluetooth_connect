import { Component, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SortOrder } from '@crepuscule/core';
import { TableSort } from '../../models/table-sort.interface';
import { TableComponent } from '../table/table.component';
import { TableSortHeaderComponent } from './table-sort-header.component';

@Component({
  imports: [TableComponent, TableSortHeaderComponent],
  template: `
    <ui-table [sort]="sort()" (sortChange)="emitted = $event">
      <tr table-header>
        <th uiTableSortHeader="name">Name</th>
      </tr>
    </ui-table>
  `,
})
class TableSortHeaderHostComponent {
  public readonly sort: WritableSignal<TableSort | null> = signal<TableSort | null>(null);
  public emitted: TableSort | null = null;
}

describe('TableSortHeaderComponent', () => {
  let fixture: ComponentFixture<TableSortHeaderHostComponent>;
  let host: TableSortHeaderHostComponent;

  const header = (): HTMLElement => fixture.nativeElement.querySelector('th');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableSortHeaderHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TableSortHeaderHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render an unsorted header', () => {
    expect(header().getAttribute('aria-sort')).toBe('none');
  });

  it('should keep the sort icon out of the flow so the label stays centered', () => {
    const icon: HTMLElement = header().querySelector('ui-icon') as HTMLElement;

    expect(icon.classList).toContain('absolute');
    expect(icon.classList).toContain('left-full');
  });

  it('should request an ascending sort on first click', () => {
    header().querySelector('button')?.click();

    expect(host.emitted).toEqual({ key: 'name', order: SortOrder.ASC });
  });

  it('should request a descending sort when already ascending', async () => {
    host.sort.set({ key: 'name', order: SortOrder.ASC });
    fixture.detectChanges();
    await fixture.whenStable();

    header().querySelector('button')?.click();

    expect(header().getAttribute('aria-sort')).toBe('ascending');
    expect(host.emitted).toEqual({ key: 'name', order: SortOrder.DESC });
  });
});
