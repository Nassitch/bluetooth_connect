import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DETAILS_FIXTURE } from '../../../core/testing/bluetooth-service.mock';
import { SdpRecordCard } from './sdp-record-card';

describe('SdpRecordCard', () => {
  let fixture: ComponentFixture<SdpRecordCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SdpRecordCard] }).compileComponents();
    fixture = TestBed.createComponent(SdpRecordCard);
  });

  it('should render the decoded record and its attributes', async () => {
    fixture.componentRef.setInput('record', DETAILS_FIXTURE.sdpRecords[0]);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('iAP2');
    expect(element.textContent).toContain('Port série (SPP) 1.2');
    expect(element.textContent).toContain('0x0100');
    expect(element.querySelector('ui-badge')).toBeNull();
  });

  it('should flag unidentified services', async () => {
    fixture.componentRef.setInput('record', DETAILS_FIXTURE.sdpRecords[1]);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-badge')?.textContent).toContain('Non identifié');
    expect(element.textContent).toContain('Aucun attribut SDP brut');
  });
});
