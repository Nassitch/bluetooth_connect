export interface PasswordStrength {
  readonly hasUpperCase: boolean;
  readonly hasLowerCase: boolean;
  readonly hasNumeric: boolean;
  readonly hasSpecialChar: boolean;
  readonly hasMinLength: boolean;
  readonly hasMaxLength: boolean;
  readonly hasAllowedChars: boolean;
  readonly minLength: number;
  readonly maxLength: number;
}
