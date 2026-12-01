export interface LengthErrorDetail {
  readonly requiredLength: number;
  readonly actualLength: number;
}

export interface CountErrorDetail {
  readonly requiredCount: number;
  readonly actualCount: number;
}

export interface MinErrorDetail {
  readonly min: number;
}

export interface MaxErrorDetail {
  readonly max: number;
}
