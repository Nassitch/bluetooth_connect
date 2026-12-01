import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'autoColor',
})
export class AutoColorPipe implements PipeTransform {
  private readonly colorMap = new Map<string, string>([
    ['A', '#fecaca'],
    ['B', '#fed7aa'],
    ['C', '#fde68a'],
    ['D', '#f3d7a2'],
    ['E', '#d9f99d'],
    ['F', '#bbf7d0'],
    ['G', '#a7f3d0'],
    ['H', '#99f6e4'],
    ['I', '#a5f3fc'],
    ['J', '#bae6fd'],
    ['K', '#bfdbfe'],
    ['L', '#c7d2fe'],
    ['M', '#ddd6fe'],
    ['N', '#e9d5ff'],
    ['O', '#f5d0fe'],
    ['P', '#fce7f3'],
    ['Q', '#fecdd3'],
    ['R', '#fecaca'],
    ['S', '#fed7aa'],
    ['T', '#fde68a'],
    ['U', '#d9f99d'],
    ['V', '#bbf7d0'],
    ['W', '#99f6e4'],
    ['X', '#a5f3fc'],
    ['Y', '#bfdbfe'],
    ['Z', '#e9d5ff'],
    ['0', '#fecaca'],
    ['1', '#fed7aa'],
    ['2', '#fde68a'],
    ['3', '#d9f99d'],
    ['4', '#a7f3d0'],
    ['5', '#a5f3fc'],
    ['6', '#bfdbfe'],
    ['7', '#c7d2fe'],
    ['8', '#ddd6fe'],
    ['9', '#f5d0fe'],
  ]);

  transform(text: string): string {
    if (!text || text.length === 0) {
      return '#e5e7eb';
    }

    const firstLetter: string = text.charAt(0).toUpperCase();
    return this.colorMap.get(firstLetter) ?? '#e5e7eb';
  }
}
