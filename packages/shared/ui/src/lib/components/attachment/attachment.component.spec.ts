import { ComponentFixture, TestBed } from '@angular/core/testing';

import { By } from '@angular/platform-browser';
import { NEVER, of } from 'rxjs';
import { IconComponent } from '../icon/icon.component';
import { AttachmentComponent } from './attachment.component';
import { PdfjsService } from '../../services/pdfjs.service';
import { AttachmentSource } from '../../models/attachment.type';
import { provideFileTesting } from '../../testing/file-gateway.fixture';
import { settleClosingOverlay } from '../../testing/overlay.fixture';

describe('AttachmentComponent', () => {
  let component: AttachmentComponent;
  let fixture: ComponentFixture<AttachmentComponent>;
  let pdfjsService: jasmine.SpyObj<PdfjsService>;

  const card = (): HTMLElement => fixture.nativeElement.firstElementChild as HTMLElement;

  const cardIconName = (): string =>
    fixture.debugElement.query(By.directive(IconComponent)).componentInstance.iconName();

  const openMenu = (): HTMLButtonElement[] => {
    (fixture.nativeElement.querySelector('ui-dropdown button') as HTMLButtonElement).click();
    fixture.detectChanges();
    return Array.from(fixture.nativeElement.querySelectorAll('.dropdown-item'));
  };

  const menuLabels = (): string[] =>
    openMenu().map((item: HTMLButtonElement): string => item.textContent?.trim() ?? '');

  const clickMenuItem = (label: string): void => {
    openMenu()
      .find((item: HTMLButtonElement): boolean => item.textContent?.trim() === label)
      ?.click();
    fixture.detectChanges();
  };

  const setTextFile = (): void => {
    fixture.componentRef.setInput('file', {
      id: 'file-id',
      originalName: 'notes.txt',
      filename: 'file-id.txt',
      size: 512,
      mimetype: 'text/plain',
    });
    fixture.detectChanges();
  };

  const setImageFile = (): void => {
    fixture.componentRef.setInput('file', {
      id: 'photo-id',
      originalName: 'facade.webp',
      filename: 'photo-id.webp',
      size: 2048,
      mimetype: 'image/webp',
    });
    fixture.detectChanges();
  };

  beforeEach(async () => {
    pdfjsService = jasmine.createSpyObj<PdfjsService>('PdfjsService', [
      'openDocument',
      'renderTextLayer',
    ]);
    pdfjsService.openDocument.and.returnValue(new Promise<never>((): void => {}));

    await TestBed.configureTestingModule({
      imports: [AttachmentComponent],
      providers: [
        provideFileTesting(),
        { provide: PdfjsService, useValue: pdfjsService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AttachmentComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('file', {
      id: 'file-id',
      originalName: 'plan.pdf',
      filename: 'file-id.pdf',
      size: 1024,
      mimetype: 'application/pdf',
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('row variant', () => {
    it('should not offer details nor view for non pdf documents', () => {
      setTextFile();

      expect(menuLabels()).toEqual(['Supprimer']);
    });

    it('should offer to view pdf documents', () => {
      expect(menuLabels()).toEqual(['Voir', 'Supprimer']);
    });

    it('should place the view action above the download action', () => {
      fixture.componentRef.setInput('removable', false);
      fixture.componentRef.setInput('downloadable', true);
      fixture.detectChanges();

      expect(menuLabels()).toEqual(['Voir', 'Télécharger']);
    });

    it('should not offer to view a pdf it has no way to load', () => {
      fixture.componentRef.setInput('file', {
        originalName: 'cerfa.pdf',
        mimetype: 'application/pdf',
      });
      fixture.componentRef.setInput('downloadable', true);
      fixture.detectChanges();

      expect(menuLabels()).toEqual(['Télécharger', 'Supprimer']);
    });

    it('should view a pdf through the given preview loader', async () => {
      const blob: Blob = new Blob(['%PDF-1.7'], { type: 'application/pdf' });
      const loaded: AttachmentSource[] = [];
      fixture.componentRef.setInput('file', {
        originalName: 'cerfa.pdf',
        mimetype: 'application/pdf',
      });
      fixture.componentRef.setInput('previewLoader', (file: AttachmentSource) => {
        loaded.push(file);
        return of(blob);
      });
      fixture.detectChanges();

      clickMenuItem('Voir');
      await fixture.whenStable();

      expect(loaded.map((file: AttachmentSource): string => file.originalName)).toEqual([
        'cerfa.pdf',
      ]);
      expect(pdfjsService.openDocument).toHaveBeenCalledWith(blob, jasmine.any(AbortSignal));
    });

    it('should list details, download and delete actions for images', () => {
      fixture.componentRef.setInput('downloadable', true);
      setImageFile();

      expect(menuLabels()).toEqual(['Détails', 'Télécharger', 'Supprimer']);
    });

    it('should hide the menu when a document has no action', () => {
      fixture.componentRef.setInput('removable', false);
      setTextFile();

      expect(fixture.nativeElement.querySelector('ui-dropdown')).toBeNull();
    });

    it('should emit download when the download action is selected', () => {
      let downloaded: boolean = false;
      component.download.subscribe((): void => {
        downloaded = true;
      });
      fixture.componentRef.setInput('downloadable', true);
      fixture.detectChanges();

      clickMenuItem('Télécharger');

      expect(downloaded).toBe(true);
    });

    it('should emit remove when the delete action is selected', () => {
      let removed: boolean = false;
      component.remove.subscribe((): void => {
        removed = true;
      });

      clickMenuItem('Supprimer');

      expect(removed).toBe(true);
    });

    it('should disable the delete action when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();

      const remove: HTMLButtonElement | undefined = openMenu().find(
        (item: HTMLButtonElement): boolean => item.textContent?.trim() === 'Supprimer'
      );
      expect(remove?.disabled).toBe(true);
    });

    it('should render a plain card on the background surface without a bento card', () => {
      expect(fixture.nativeElement.querySelector('ui-bento-card')).toBeNull();
      expect(card().classList).toContain('bg-(--background)');
      expect(card().classList).toContain('justify-between');
    });

    it('should show the date below the name instead of the size', () => {
      fixture.componentRef.setInput('file', {
        id: 'file-id',
        originalName: 'plan.pdf',
        filename: 'file-id.pdf',
        size: 1024,
        mimetype: 'application/pdf',
        createdAt: '2026-10-04T10:00:00.000Z',
      });
      fixture.detectChanges();

      expect(card().textContent).toContain('2026');
      expect(card().textContent).not.toContain('KB');
    });

    it('should use the pdf icon for pdf documents', () => {
      expect(cardIconName()).toBe('pdf');
    });

    it('should use the overridden icon for the matching kind', () => {
      fixture.componentRef.setInput('iconOverrides', { pdf: 'pdf-solid' });
      fixture.detectChanges();

      expect(cardIconName()).toBe('pdf-solid');
    });

    it('should keep the generic file icon for other documents', () => {
      fixture.componentRef.setInput('file', {
        id: 'file-id',
        originalName: 'notes.txt',
        filename: 'file-id.txt',
        size: 512,
        mimetype: 'text/plain',
      });
      fixture.detectChanges();

      expect(cardIconName()).toBe('file');
    });

    it('should use the play icon for videos', () => {
      fixture.componentRef.setInput('file', {
        originalName: 'visite.mp4',
        mimetype: 'video/mp4',
      });
      fixture.detectChanges();

      expect(cardIconName()).toBe('play');
    });

    it('should render images as an icon without loading their content', () => {
      let loaded: boolean = false;
      fixture.componentRef.setInput('previewLoader', () => {
        loaded = true;
        return of(new Blob());
      });
      setImageFile();

      expect(fixture.nativeElement.querySelector('img')).toBeNull();
      expect(card().querySelector('ui-icon')).not.toBeNull();
      expect(loaded).toBe(false);
    });

    it('should show the image in the viewer', async () => {
      fixture.componentRef.setInput('previewLoader', () => of(new Blob()));
      setImageFile();

      clickMenuItem('Détails');
      await fixture.whenStable();
      fixture.detectChanges();

      expect(document.body.querySelector('ui-image-viewer img')).not.toBeNull();
    });

    it('should show a spinner in the viewer while the image is loading', () => {
      fixture.componentRef.setInput('previewLoader', () => NEVER);
      setImageFile();

      clickMenuItem('Détails');
      fixture.detectChanges();

      expect(document.body.querySelector('ui-image-viewer ui-spinner')).not.toBeNull();
    });

    it('should not offer navigation when the image has no sibling', () => {
      fixture.componentRef.setInput('previewLoader', () => NEVER);
      setImageFile();

      clickMenuItem('Détails');
      fixture.detectChanges();

      expect(document.body.querySelector('.image-viewer-next')).toBeNull();
    });

    it('should navigate between the image siblings and close the viewer', async () => {
      const first: AttachmentSource = {
        originalName: 'first.webp',
        mimetype: 'image/webp',
      };
      const second: AttachmentSource = {
        originalName: 'second.webp',
        mimetype: 'image/webp',
      };
      fixture.componentRef.setInput('previewLoader', () => of(new Blob()));
      fixture.componentRef.setInput('file', first);
      fixture.componentRef.setInput('siblings', [
        first,
        { originalName: 'notes.txt', mimetype: 'text/plain' },
        second,
      ]);
      fixture.detectChanges();

      clickMenuItem('Détails');
      await fixture.whenStable();
      fixture.detectChanges();

      expect(document.body.querySelector('figcaption')?.textContent).toContain('first.webp');
      (document.body.querySelector('.image-viewer-next button') as HTMLButtonElement).click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(document.body.querySelector('figcaption')?.textContent).toContain('second.webp');
      expect(document.body.querySelector('figcaption')?.textContent).toContain('2 / 2');

      const overlay: Element | null = document.body.querySelector('ui-image-viewer [role="dialog"]');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await settleClosingOverlay(fixture, overlay);

      expect(document.body.querySelector('ui-image-viewer')).toBeNull();
    });

    it('should preload the neighbour images once and reuse them when navigating back', async () => {
      const images: AttachmentSource[] = ['first', 'second', 'third'].map(
        (name: string): AttachmentSource => ({ originalName: `${name}.webp`, mimetype: 'image/webp' })
      );
      const loads: string[] = [];
      fixture.componentRef.setInput('previewLoader', (file: AttachmentSource) => {
        loads.push(file.originalName);
        return of(new Blob());
      });
      fixture.componentRef.setInput('file', images[1]);
      fixture.componentRef.setInput('siblings', images);
      fixture.detectChanges();

      clickMenuItem('Détails');
      await fixture.whenStable();
      fixture.detectChanges();
      (document.body.querySelector('.image-viewer-next button') as HTMLButtonElement).click();
      await fixture.whenStable();
      fixture.detectChanges();
      (document.body.querySelector('.image-viewer-previous button') as HTMLButtonElement).click();
      await fixture.whenStable();

      expect(loads).toEqual(['second.webp', 'third.webp', 'first.webp']);
    });

    it('should keep the extension apart from the truncated base name', () => {
      fixture.componentRef.setInput('file', {
        id: 'photo-id',
        originalName: 'IMG_20261004_153012_un_nom_de_fichier_vraiment_tres_long.webp',
        filename: 'photo-id.webp',
        size: 2048,
        mimetype: 'application/pdf',
      });
      fixture.detectChanges();

      const parts: HTMLSpanElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('p.flex > span')
      );
      expect(parts.map((part: HTMLSpanElement): string => part.textContent ?? '')).toEqual([
        'IMG_20261004_153012_un_nom_de_fichier_vraiment_tres_long',
        '.webp',
      ]);
    });
  });

  describe('media variant', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('variant', 'media');
      fixture.componentRef.setInput('file', {
        originalName: 'land-field.webp',
        mimetype: 'image/webp',
        src: '/assets/img/land/land-field.webp',
        alt: 'Terrain',
        width: 1600,
        height: 900,
      });
      fixture.detectChanges();
    });

    it('should render the image when its source is known', () => {
      expect(fixture.nativeElement.querySelector('img')?.getAttribute('alt')).toBe('Terrain');
      expect(fixture.nativeElement.querySelector('video')).toBeNull();
    });

    it('should crop the image when cover is enabled', () => {
      fixture.componentRef.setInput('cover', true);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('img')?.classList).toContain('object-cover');
    });

    it('should render the video when its source is known', () => {
      fixture.componentRef.setInput('file', {
        originalName: 'demo.mp4',
        mimetype: 'video/mp4',
        src: '/assets/video/demo.mp4',
        alt: 'Démonstration',
        width: 1600,
        height: 900,
      });
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('video')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('img')).toBeNull();
    });

    it('should fall back to the poster while the video is missing', () => {
      fixture.componentRef.setInput('file', {
        originalName: 'demo.mp4',
        mimetype: 'video/mp4',
        src: null,
        alt: 'Démonstration',
        width: 1600,
        height: 900,
        poster: '/assets/img/land/land-field.webp',
      });
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('img')?.getAttribute('src')).toBe(
        '/assets/img/land/land-field.webp'
      );
      expect(fixture.nativeElement.querySelector('video')).toBeNull();
    });

    it('should render a crossed grey placeholder with the media proportions while the file is missing', () => {
      fixture.componentRef.setInput('file', {
        originalName: 'illustration.webp',
        mimetype: 'image/webp',
        src: null,
        alt: 'Illustration',
        width: 4,
        height: 3,
      });
      fixture.detectChanges();

      const placeholder: HTMLElement = fixture.nativeElement.querySelector('[role="img"]');
      expect(placeholder.getAttribute('aria-label')).toBe('Illustration');
      expect(placeholder.style.aspectRatio).toBe('4 / 3');
      expect(placeholder.querySelectorAll('svg line').length).toBe(2);
    });
  });

  describe('inline variant', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('variant', 'inline');
    });

    it('should render the image from its source', () => {
      fixture.componentRef.setInput('file', {
        originalName: 'photo.webp',
        mimetype: 'image/webp',
        src: '/uploads/view/photo.webp',
      });
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('img')?.getAttribute('src')).toBe(
        '/uploads/view/photo.webp'
      );
    });

    it('should render documents as an icon with their name and size', () => {
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('img')).toBeNull();
      expect(cardIconName()).toBe('pdf');
      expect(fixture.nativeElement.textContent).toContain('plan.pdf');
      expect(fixture.nativeElement.querySelector('ui-dropdown')).toBeNull();
    });
  });
});
