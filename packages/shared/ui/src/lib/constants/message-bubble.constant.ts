import { MessageBubbleColorStyle, MessageBubbleRole } from '../models/message-bubble.type';

export const MESSAGE_BUBBLE_COLORS: Record<MessageBubbleRole, MessageBubbleColorStyle> = {
  sender: { background: 'bg-(--background)', text: 'text-(--text-primary)' },
  recipient: { background: 'bg-(--primary)', text: 'text-(--white)' },
};
