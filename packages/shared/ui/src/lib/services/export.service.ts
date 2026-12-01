import { Injectable } from '@angular/core';
import { DataTableColumn } from '../models/data-table.interface';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  public exportToCSV<T>(
    data: T[],
    columns: DataTableColumn<T>[],
    filename: string = 'export'
  ): void {
    if (data.length === 0) {
      return;
    }

    const headers: string = columns.map((col: DataTableColumn<T>): string => col.label).join(',');
    const rows: string[] = data.map((row: T): string => {
      return columns
        .map((col: DataTableColumn<T>): string => {
          const value: string = this.getCellValue(row, col);
          return this.escapeCSV(value);
        })
        .join(',');
    });

    const csv: string = [headers, ...rows].join('\n');
    this.downloadFile(csv, `${filename}.csv`, 'text/csv;charset=utf-8;');
  }

  public exportToExcel<T>(
    data: T[],
    columns: DataTableColumn<T>[],
    filename: string = 'export'
  ): void {
    if (data.length === 0) {
      return;
    }

    const headers: string = columns
      .map((col: DataTableColumn<T>): string => `<th>${col.label}</th>`)
      .join('');
    const rows: string = data
      .map((row: T): string => {
        const cells: string = columns
          .map((col: DataTableColumn<T>): string => {
            const value: string = this.getCellValue(row, col);
            return `<td>${value}</td>`;
          })
          .join('');
        return `<tr>${cells}</tr>`;
      })
      .join('');

    const table = `
      <table>
        <thead><tr>${headers}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    const excelContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head>
          <meta charset="UTF-8">
          <style>table { border-collapse: collapse; } th, td { border: 1px solid #ddd; padding: 8px; }</style>
        </head>
        <body>${table}</body>
      </html>
    `;

    this.downloadFile(excelContent, `${filename}.xls`, 'application/vnd.ms-excel');
  }

  private getCellValue<T>(row: T, column: DataTableColumn<T>): string {
    const value: unknown = (row as Record<string, unknown>)[column.key];
    if (column.render) {
      return column.render(value, row);
    }
    return String(value ?? '');
  }

  private escapeCSV(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url: string = window.URL.createObjectURL(blob);
    const link: HTMLAnchorElement = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
