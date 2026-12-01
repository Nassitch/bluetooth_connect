import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableCellDirective } from './table-cell.directive';

@Component({
  imports: [TableCellDirective],
  template: `
    <table>
      <tr>
        <td uiTableCell>Name</td>
        <td uiTableCell [align]="'end'">12</td>
      </tr>
    </table>
  `,
})
class TableCellHostComponent {}

describe('TableCellDirective', () => {
  let fixture: ComponentFixture<TableCellHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableCellHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TableCellHostComponent);
    fixture.detectChanges();
  });

  it('should share the header padding and follow the column alignment', () => {
    const cells: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('td'));

    expect(cells[0].classList).toContain('px-6');
    expect(cells[0].classList).toContain('text-left');
    expect(cells[1].classList).toContain('text-right');
  });
});
