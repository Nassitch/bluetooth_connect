import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableHeaderCellDirective } from './table-header-cell.directive';

@Component({
  imports: [TableHeaderCellDirective],
  template: `
    <table>
      <tr>
        <th uiTableHeaderCell>Name</th>
        <th uiTableHeaderCell [align]="'end'">Total</th>
      </tr>
    </table>
  `,
})
class TableHeaderCellHostComponent {}

describe('TableHeaderCellDirective', () => {
  let fixture: ComponentFixture<TableHeaderCellHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableHeaderCellHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TableHeaderCellHostComponent);
    fixture.detectChanges();
  });

  it('should align headers to the start by default and to the end on demand', () => {
    const headers: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('th'));

    expect(headers[0].classList).toContain('text-left');
    expect(headers[1].classList).toContain('text-right');
    expect(headers[1].classList).not.toContain('text-left');
  });
});
