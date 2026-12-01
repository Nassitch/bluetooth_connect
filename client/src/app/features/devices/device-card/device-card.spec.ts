import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AIRPODS_FIXTURE, DEVICE_FIXTURE } from '../../../core/testing/bluetooth-service.mock';
import { DeviceCard } from './device-card';

describe('DeviceCard', () => {
  let fixture: ComponentFixture<DeviceCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceCard],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DeviceCard);
  });

  it('should render the connected device summary', async () => {
    fixture.componentRef.setInput('device', DEVICE_FIXTURE);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('BeatsPill+');
    expect(element.textContent).toContain('Connecté');
    expect(element.textContent).toContain('Audio/Vidéo › Haut-parleur (0x2C0414)');
    expect(element.textContent).toContain('0x290B');
    expect(element.querySelectorAll('ui-key-figure').length).toBe(1);
  });

  it('should render the Apple pods battery levels', async () => {
    fixture.componentRef.setInput('device', AIRPODS_FIXTURE);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('AirPods (2e génération)');
    expect(element.textContent).toContain('Appairé');
    expect(element.querySelectorAll('ui-key-figure').length).toBe(3);
  });

  it('should prefer the custom name and flag favourites', async () => {
    fixture.componentRef.setInput('device', { ...DEVICE_FIXTURE, alias: 'Enceinte salon', favorite: true });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Enceinte salon');
    expect(element.textContent).toContain('Nom système');
    expect(element.textContent).toContain('Favori');
  });

  it('should link to the inspection page', async () => {
    fixture.componentRef.setInput('device', DEVICE_FIXTURE);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector<HTMLAnchorElement>('ui-button a');
    expect(link?.getAttribute('href')).toContain('/devices/');
  });
});
