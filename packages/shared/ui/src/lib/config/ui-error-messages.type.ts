export type UiErrorMessageFn = (detail: unknown) => string;

export type UiErrorMessages = Readonly<Record<string, UiErrorMessageFn>>;
