import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VERSION_LABEL_FIXTURE, createUpdaterServiceMock } from '../../testing/updater-service.mock';
import { UPDATE_STAGE_MESSAGES } from '../../updater/updater.constants';
import { UpdaterService } from '../../updater/updater.service';
import { SplashScreenComponent } from './splash-screen.component';

describe('SplashScreenComponent', () => {
  let fixture: ComponentFixture<SplashScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SplashScreenComponent],
      providers: [{ provide: UpdaterService, useValue: createUpdaterServiceMock() }],
    }).compileComponents();
    fixture = TestBed.createComponent(SplashScreenComponent);
  });

  it('should show a spinner while checking for updates', async () => {
    fixture.componentRef.setInput('phase', { stage: 'checking' });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-spinner')).not.toBeNull();
    expect(element.textContent).toContain(UPDATE_STAGE_MESSAGES.checking);
  });

  it('should show the download progress when its size is known', async () => {
    fixture.componentRef.setInput('phase', { stage: 'downloading', downloaded: 50, total: 100 });
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-progress-gauge')).not.toBeNull();
    expect(element.textContent).toContain(UPDATE_STAGE_MESSAGES.downloading);
  });

  it('should fall back to a spinner when the download size is unknown', async () => {
    fixture.componentRef.setInput('phase', { stage: 'downloading', downloaded: 50, total: null });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('ui-progress-gauge')).toBeNull();
  });

  it('should display the installed version', async () => {
    fixture.componentRef.setInput('phase', { stage: 'installing' });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(VERSION_LABEL_FIXTURE);
  });
});
