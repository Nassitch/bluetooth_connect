import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { SizeType } from '../../models/size.type';
import { AutoColorPipe } from '../../pipes/auto-color.pipe';

@Component({
  selector: 'ui-avatar',
  imports: [AutoColorPipe],
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.css',
})
export class AvatarComponent {
  public firstName: InputSignal<string> = input.required<string>();
  public size: InputSignal<SizeType> = input<SizeType>('s');

  private readonly sizeMap = new Map<SizeType, string>([
    ['xxs', 'h-4 w-4 text-xs p-3'],
    ['xs', 'h-6 w-6 text-xs p-3'],
    ['s', 'h-10 w-10 text-lg'],
    ['m', 'h-14 w-14 text-3xl'],
    ['l', 'h-18 w-18 text-4xl'],
    ['xl', 'h-22 w-22 text-6xl'],
    ['xxl', 'h-30 w-30 text-9xl'],
  ]);

  protected currentSize: Signal<string> = computed(
    (): string => this.sizeMap.get(this.size()) ?? ''
  );
}
