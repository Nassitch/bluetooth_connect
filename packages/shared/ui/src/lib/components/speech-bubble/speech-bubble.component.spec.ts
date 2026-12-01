import { Component, signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpeechBubbleTailAlign, SpeechBubblePosition } from '../../models/speech-bubble.type';
import { SPEECH_BUBBLE_PLACEMENTS } from '../../constants/speech-bubble.constant';
import { SpeechBubbleComponent } from './speech-bubble.component';

@Component({
  imports: [SpeechBubbleComponent],
  template: `
    <ui-speech-bubble [position]="position()" [tailAlign]="tailAlign()">
      <p class="projected">Une nouvelle notification</p>
    </ui-speech-bubble>
  `,
})
class SpeechBubbleHostComponent {
  public readonly position: WritableSignal<SpeechBubblePosition> =
    signal<SpeechBubblePosition>('below');
  public readonly tailAlign: WritableSignal<SpeechBubbleTailAlign> =
    signal<SpeechBubbleTailAlign>('end');
}

describe('SpeechBubbleComponent', () => {
  let fixture: ComponentFixture<SpeechBubbleHostComponent>;

  const query = (selector: string): Element | null => fixture.nativeElement.querySelector(selector);
  const hasClasses = (element: Element | null, classes: string): boolean =>
    classes.split(' ').every((name: string): boolean => !!element?.classList.contains(name));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpeechBubbleHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SpeechBubbleHostComponent);
    await fixture.whenStable();
  });

  it('should project its content inside the bubble', () => {
    expect(query('.speech-bubble .projected')?.textContent).toContain('Une nouvelle notification');
  });

  it('should place the bubble below its target with the tail at the end by default', () => {
    expect(hasClasses(query('.speech-bubble-tail'), SPEECH_BUBBLE_PLACEMENTS.below.end.tail)).toBe(
      true
    );
    expect(hasClasses(query('.speech-bubble'), SPEECH_BUBBLE_PLACEMENTS.below.end.origin)).toBe(true);
  });

  it('should place the bubble at the requested position and alignment', async () => {
    fixture.componentInstance.position.set('above');
    fixture.componentInstance.tailAlign.set('start');
    await fixture.whenStable();

    expect(
      hasClasses(query('.speech-bubble-tail'), SPEECH_BUBBLE_PLACEMENTS.above.start.tail)
    ).toBe(true);
    expect(hasClasses(query('.speech-bubble'), SPEECH_BUBBLE_PLACEMENTS.above.start.origin)).toBe(
      true
    );
  });
});
