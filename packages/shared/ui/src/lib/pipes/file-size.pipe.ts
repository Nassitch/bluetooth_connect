import { Pipe, PipeTransform } from '@angular/core';
import { ByteUtil } from '@crepuscule/core';

@Pipe({
  name: 'fileSize',
})
export class FileSizePipe implements PipeTransform {
  transform(bytes: number = 0): string {
    return ByteUtil.formatSize(bytes);
  }
}
