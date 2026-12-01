import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AirPodsStatus } from '@bluetooth-connect/shared';

import { BluetoothService } from '../../../core/bluetooth/bluetooth.service';
import { AirPodsListener } from '../../../core/bluetooth/bluetooth.type';
import { AIRPODS_FIXTURE, createBluetoothServiceMock } from '../../../core/testing/bluetooth-service.mock';
import { AirPodsCard } from './airpods-card';

describe('AirPodsCard', () => {
  let fixture: ComponentFixture<AirPodsCard>;
  let bluetooth: ReturnType<typeof createBluetoothServiceMock>;

  beforeEach(async () => {
    bluetooth = createBluetoothServiceMock();
    await TestBed.configureTestingModule({
      imports: [AirPodsCard],
      providers: [{ provide: BluetoothService, useValue: bluetooth }],
    }).compileComponents();
  });

  it('should render the live AirPods state', async () => {
    fixture = TestBed.createComponent(AirPodsCard);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('AirPods (2e génération)');
    expect(element.textContent).toContain('Boîtier ouvert');
    expect(element.textContent).toContain('Dans l’oreille');
    expect(element.querySelectorAll('ui-key-figure').length).toBe(3);
  });

  it('should invite to open the case when no AirPods are detected', async () => {
    bluetooth.airPods.mockResolvedValue(null);
    fixture = TestBed.createComponent(AirPodsCard);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Ouvrez le boîtier');
    expect(element.querySelectorAll('ui-key-figure').length).toBe(0);
  });

  it('should follow live updates', async () => {
    let notify: AirPodsListener = (): void => undefined;
    bluetooth.onAirPodsChange.mockImplementation(async (listener: AirPodsListener) => {
      notify = listener;
      return (): void => undefined;
    });
    fixture = TestBed.createComponent(AirPodsCard);
    await fixture.whenStable();
    const update: AirPodsStatus = { ...AIRPODS_FIXTURE.apple!, lidOpen: false };
    notify(update);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Boîtier fermé');
  });
});
