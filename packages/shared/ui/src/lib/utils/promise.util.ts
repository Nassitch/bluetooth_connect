export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expiry: Promise<never> = new Promise<never>((_resolve, reject): void => {
    timer = setTimeout((): void => reject(new Error(message)), timeoutMs);
  });

  return Promise.race([promise, expiry]).finally((): void => clearTimeout(timer));
}
