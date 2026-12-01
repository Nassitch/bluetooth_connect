import { ComponentFixture } from '@angular/core/testing';
import { animationsSettled } from '../utils/animation.util';

export async function settleClosingOverlay<T>(
  fixture: ComponentFixture<T>,
  overlay: Element | null
): Promise<void> {
  await fixture.whenStable();
  if (overlay) {
    await animationsSettled(overlay);
  }
  await fixture.whenStable();
  fixture.detectChanges();
}
