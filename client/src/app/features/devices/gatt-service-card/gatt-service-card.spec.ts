import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DETAILS_FIXTURE } from '../../../core/testing/bluetooth-service.mock';
import { GattServiceCard } from './gatt-service-card';

describe('GattServiceCard', () => {
  let fixture: ComponentFixture<GattServiceCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [GattServiceCard] }).compileComponents();
    fixture = TestBed.createComponent(GattServiceCard);
  });

  it('should render the characteristics with their decoded values', async () => {
    fixture.componentRef.setInput('service', DETAILS_FIXTURE.gattServices[0]);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain("Informations de l'appareil");
    expect(element.textContent).toContain('Révision du firmware');
    expect(element.textContent).toContain('Lecture');
    expect(element.textContent).toContain('31 2E 32');
  });

  it('should flag unidentified services without characteristics', async () => {
    fixture.componentRef.setInput('service', { uuid: 'abcd', name: null, characteristics: [] });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-badge')?.textContent).toContain('Non identifié');
    expect(element.textContent).toContain('Aucune caractéristique');
  });
});
