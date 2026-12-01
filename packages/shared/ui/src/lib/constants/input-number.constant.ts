import { FIELD_BASE_CLASSES, FIELD_LIGHT_CLASSES } from './form-field.constant';

export const INPUT_NUMBER_REPEAT_DELAY_MS: number = 500;

export const INPUT_NUMBER_REPEAT_INTERVAL_MS: number = 50;

export const INPUT_NUMBER_FIELD_CLASSES: string = `${FIELD_BASE_CLASSES} ${FIELD_LIGHT_CLASSES} w-full flex-1 rounded-l-(--round-xxs) px-2.5 placeholder:text-(--text-secondary) focus-visible:z-10`;

const INPUT_NUMBER_STEP_CLASSES: string = `${FIELD_BASE_CLASSES} ${FIELD_LIGHT_CLASSES} -ml-px flex w-8 shrink-0 cursor-pointer items-center justify-center select-none touch-manipulation enabled:hover:bg-(--glace-light) enabled:active:translate-y-px focus-visible:z-10`;

export const INPUT_NUMBER_DECREMENT_CLASSES: string = INPUT_NUMBER_STEP_CLASSES;

export const INPUT_NUMBER_INCREMENT_CLASSES: string = `${INPUT_NUMBER_STEP_CLASSES} rounded-r-(--round-xxs)`;
