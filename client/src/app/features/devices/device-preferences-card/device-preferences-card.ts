import {
  Component,
  InputSignal,
  OutputEmitterRef,
  Signal,
  WritableSignal,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ALIAS_MAX_LENGTH, DevicePreference } from '@bluetooth-connect/shared';
import {
  BentoCardComponent,
  ButtonComponent,
  InputComponent,
  SwitchComponent,
  ToastService,
} from '@crepuscule/ui';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import {
  ALIAS_HINT,
  ALIAS_LABEL,
  FAVORITE_DESCRIPTION,
  FAVORITE_LABEL,
  FAVORITE_LABEL_ID,
  PREFERENCES_TITLE,
  PREFERENCE_SAVED_MESSAGE,
  SAVE_LABEL,
} from './device-preferences-card.constants';

@Component({
  selector: 'bc-device-preferences-card',
  imports: [BentoCardComponent, ButtonComponent, FormsModule, InputComponent, SwitchComponent],
  templateUrl: './device-preferences-card.html',
  styleUrl: './device-preferences-card.css',
  host: { class: 'block' },
})
export class DevicePreferencesCard {
  private readonly bluetooth: BluetoothService = inject<BluetoothService>(BluetoothService);
  private readonly toast: ToastService = inject<ToastService>(ToastService);

  public readonly address: InputSignal<string> = input.required<string>();
  public readonly alias: InputSignal<string | null> = input<string | null>(null);
  public readonly favorite: InputSignal<boolean> = input<boolean>(false);
  public readonly saved: OutputEmitterRef<DevicePreference> = output<DevicePreference>();

  protected readonly title: string = PREFERENCES_TITLE;
  protected readonly aliasLabel: string = ALIAS_LABEL;
  protected readonly aliasHint: string = ALIAS_HINT;
  protected readonly favoriteLabel: string = FAVORITE_LABEL;
  protected readonly favoriteDescription: string = FAVORITE_DESCRIPTION;
  protected readonly favoriteLabelId: string = FAVORITE_LABEL_ID;
  protected readonly saveLabel: string = SAVE_LABEL;

  protected readonly aliasDraft: WritableSignal<string> = linkedSignal((): string => this.alias() ?? '');
  protected readonly favoriteDraft: WritableSignal<boolean> = linkedSignal((): boolean => this.favorite());
  protected readonly saving: WritableSignal<boolean> = signal<boolean>(false);

  protected readonly invalid: Signal<boolean> = computed(
    (): boolean => this.aliasDraft().trim().length > ALIAS_MAX_LENGTH,
  );

  protected async save(): Promise<void> {
    this.saving.set(true);
    try {
      const preference: DevicePreference = await this.bluetooth.updatePreference({
        address: this.address(),
        alias: this.aliasDraft().trim() || null,
        favorite: this.favoriteDraft(),
      });
      this.saved.emit(preference);
      this.toast.success(PREFERENCE_SAVED_MESSAGE);
    } catch (error: unknown) {
      this.toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      this.saving.set(false);
    }
  }
}
