import { InjectionToken } from '@angular/core';
import { UiFileGateway } from './ui-file-gateway.interface';

export const UI_FILE_GATEWAY: InjectionToken<UiFileGateway> = new InjectionToken<UiFileGateway>(
  'UI_FILE_GATEWAY'
);
