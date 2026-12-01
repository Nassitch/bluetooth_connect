import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SortOrder } from '@crepuscule/core';
import { TableSort } from '../../models/table-sort.interface';
import { TableComponent } from './table.component';

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;
  let emitted: TableSort | null;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;
    emitted = null;
    component.sortChange.subscribe((sort: TableSort | null): void => {
      emitted = sort;
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should sort a new column in ascending order', () => {
    fixture.componentRef.setInput('sort', { key: 'email', order: SortOrder.DESC });

    component.toggleSort('name');

    expect(emitted).toEqual({ key: 'name', order: SortOrder.ASC });
  });

  it('should invert the order of the active column', () => {
    fixture.componentRef.setInput('sort', { key: 'name', order: SortOrder.ASC });

    component.toggleSort('name');

    expect(emitted).toEqual({ key: 'name', order: SortOrder.DESC });
  });

  it('should request the default sort after a descending order', () => {
    fixture.componentRef.setInput('sort', { key: 'name', order: SortOrder.DESC });
    emitted = { key: 'name', order: SortOrder.DESC };

    component.toggleSort('name');

    expect(emitted).toBeNull();
  });
});
