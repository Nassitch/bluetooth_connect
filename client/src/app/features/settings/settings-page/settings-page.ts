import { Component, ResourceRef, Signal, computed, inject, resource } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Setting, SettingKey } from '@bluetooth-connect/shared';
import {
  BentoCardComponent,
  EmptyStateComponent,
  InputNumberComponent,
  SpinnerComponent,
  SwitchComponent,
  ToastService,
} from '@crepuscule/ui';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { PageHeader } from '../../../shared/ui/page-header/page-header';
import { ApplicationCard } from '../application-card/application-card';
import {
  BOOLEAN_TRUE,
  SETTING_DESCRIPTORS,
  SETTING_LABEL_ID_PREFIX,
  SETTING_SAVED_MESSAGE,
  SETTING_SECTIONS,
  SETTING_SECTION_TITLES,
} from './settings-page.constants';
import { SettingGroup, SettingSection, SettingView } from './settings-page.type';

@Component({
  selector: 'bc-settings-page',
  imports: [
    ApplicationCard,
    BentoCardComponent,
    EmptyStateComponent,
    FormsModule,
    InputNumberComponent,
    PageHeader,
    SpinnerComponent,
    SwitchComponent,
  ],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.css',
})
export class SettingsPage {
  private readonly bluetooth: BluetoothService = inject<BluetoothService>(BluetoothService);
  private readonly toast: ToastService = inject<ToastService>(ToastService);

  protected readonly settings: ResourceRef<Setting[] | undefined> = resource({
    loader: (): Promise<Setting[]> => this.bluetooth.settings(),
  });

  private readonly views: Signal<SettingView[]> = computed((): SettingView[] =>
    this.settings.hasValue()
      ? this.settings.value().map(
          (setting: Setting): SettingView => ({
            ...SETTING_DESCRIPTORS[setting.key],
            key: setting.key,
            labelId: `${SETTING_LABEL_ID_PREFIX}${setting.key}`,
            numericValue: Number(setting.value),
            enabled: setting.value === BOOLEAN_TRUE,
          }),
        )
      : [],
  );

  protected readonly groups: Signal<SettingGroup[]> = computed((): SettingGroup[] =>
    SETTING_SECTIONS.map(
      (section: SettingSection): SettingGroup => ({
        section,
        title: SETTING_SECTION_TITLES[section],
        views: this.views().filter((view: SettingView): boolean => view.section === section),
      }),
    ).filter((group: SettingGroup): boolean => group.views.length > 0),
  );

  protected async save(key: SettingKey, value: number | boolean): Promise<void> {
    try {
      this.settings.set(await this.bluetooth.updateSetting({ key, value: String(value) }));
      this.toast.success(SETTING_SAVED_MESSAGE);
    } catch (error: unknown) {
      this.toast.error(error instanceof Error ? error.message : String(error));
    }
  }
}
