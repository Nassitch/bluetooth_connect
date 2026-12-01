import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideFileTesting } from '../../testing/file-gateway.fixture';

import { FileDropzoneComponent } from './file-dropzone.component';

describe('FileDropzoneComponent', () => {
  let component: FileDropzoneComponent;
  let fixture: ComponentFixture<FileDropzoneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileDropzoneComponent],
      providers: [provideFileTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(FileDropzoneComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('profiles', ['document']);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('progress', () => {
    const query = (selector: string): HTMLElement | null =>
      fixture.nativeElement.querySelector(selector);

    it('should not fill the zone without upload in progress', () => {
      expect(query('.dropzone-fill')).toBeNull();
      expect(query('.dropzone-progress')).toBeNull();
    });

    it('should fill the zone from the bottom up to the sent percentage', async () => {
      fixture.componentRef.setInput('progress', { phase: 'sending', percent: 64 });
      await fixture.whenStable();

      expect(query('.dropzone-fill')?.style.height).toBe('64%');
      expect(query('.dropzone-progress')?.textContent).toContain('64 %');
      expect(query('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('64');
    });

    it('should show the percentage in the compact variant too', async () => {
      fixture.componentRef.setInput('variant', 'compact');
      fixture.componentRef.setInput('progress', { phase: 'sending', percent: 18 });
      await fixture.whenStable();

      expect(query('.dropzone-fill')?.style.height).toBe('18%');
      expect(query('.dropzone-progress')?.textContent).toContain('18 %');
    });
  });
});
