import { Component, computed, inject, input, InputSignal, Signal } from '@angular/core';
import { MessageBubbleFile } from '../../models/message-bubble-file.interface';
import { AvatarComponent } from '../avatar/avatar.component';
import { AttachmentComponent } from '../attachment/attachment.component';
import { FullDateTimePipe } from '../../pipes/full-date-time.pipe';
import { UiFileGateway } from '../../config/ui-file-gateway.interface';
import { UI_FILE_GATEWAY } from '../../config/ui-file-gateway.token';
import { AttachmentSource } from '../../models/attachment.type';
import { MessageBubbleColorStyle } from '../../models/message-bubble.type';
import { MESSAGE_BUBBLE_COLORS } from '../../constants/message-bubble.constant';
import { mimetypeFromFilename } from '../../utils/attachment.util';

@Component({
  selector: 'ui-message-bubble',
  imports: [AvatarComponent, AttachmentComponent, FullDateTimePipe],
  templateUrl: './message-bubble.component.html',
  styleUrl: './message-bubble.component.css',
})
export class MessageBubbleComponent {
  private readonly fileGateway: UiFileGateway = inject<UiFileGateway>(UI_FILE_GATEWAY);

  public firstName: InputSignal<string> = input<string>('');
  public content: InputSignal<string> = input<string>('');
  public createdAt: InputSignal<Date | string | null> = input<Date | string | null>(null);
  public file: InputSignal<MessageBubbleFile | undefined> = input<MessageBubbleFile | undefined>();
  public isOwner: InputSignal<boolean> = input<boolean>(false);

  private readonly colorStyle: Signal<MessageBubbleColorStyle> = computed(
    (): MessageBubbleColorStyle => MESSAGE_BUBBLE_COLORS[this.isOwner() ? 'sender' : 'recipient']
  );

  protected readonly alignmentClass: Signal<string> = computed((): string =>
    this.isOwner() ? 'items-end' : 'items-start'
  );

  protected readonly insetClass: Signal<string> = computed((): string =>
    this.isOwner() ? 'pr-8' : 'pl-8'
  );

  protected readonly bubbleClass: Signal<string> = computed(
    (): string => `${this.colorStyle().background} ${this.colorStyle().text}`
  );

  protected readonly attachment: Signal<AttachmentSource | null> = computed(
    (): AttachmentSource | null => {
      const file: MessageBubbleFile | undefined = this.file();

      return file
        ? {
            originalName: file.url,
            mimetype: mimetypeFromFilename(file.url),
            src: this.fileGateway.getFileUrl(file.url),
            size: file.size,
          }
        : null;
    }
  );
}
