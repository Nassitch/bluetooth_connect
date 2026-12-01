import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastService } from '@crepuscule/ui';

import {
  UPDATE_AVAILABLE_FIXTURE,
  VERSION_LABEL_FIXTURE,
  createUpdaterServiceMock,
} from '../../../core/testing/updater-service.mock';
import { UpdaterService } from '../../../core/updater/updater.service';
import { ApplicationCard } from './application-card';
import { APPLICATION_CARD_LABELS, UP_TO_DATE_MESSAGE } from './application-card.constants';

describe('ApplicationCard', () => {
  let fixture: ComponentFixture<ApplicationCard>;
  let updater: ReturnType<typeof createUpdaterServiceMock>;

  beforeEach(async () => {
    updater = createUpdaterServiceMock();
    await TestBed.configureTestingModule({
      imports: [ApplicationCard],
      providers: [{ provide: UpdaterService, useValue: updater }],
    }).compileComponents();
    fixture = TestBed.createComponent(ApplicationCard);
    await fixture.whenStable();
  });

  function clickCheckButton(): void {
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('ui-button button')?.click();
  }

  it('should display the installed version and the check button', () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain(VERSION_LABEL_FIXTURE);
    expect(element.textContent).toContain(APPLICATION_CARD_LABELS.checkUpdate);
  });

  it('should tell the user when the application is up to date', async () => {
    const success = vi.spyOn(TestBed.inject(ToastService), 'success');
    clickCheckButton();
    await fixture.whenStable();
    expect(success).toHaveBeenCalledWith(UP_TO_DATE_MESSAGE);
    expect(updater.install).not.toHaveBeenCalled();
  });

  it('should install the update when a newer version exists', async () => {
    updater.check.mockResolvedValue(UPDATE_AVAILABLE_FIXTURE);
    clickCheckButton();
    await fixture.whenStable();
    expect(updater.install).toHaveBeenCalled();
  });

  it('should report a failed check', async () => {
    const failure = vi.spyOn(TestBed.inject(ToastService), 'error');
    updater.check.mockRejectedValue(new Error('hors ligne'));
    clickCheckButton();
    await fixture.whenStable();
    expect(failure).toHaveBeenCalledWith('hors ligne');
  });
});
