export interface Step {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  completed?: boolean;
  error?: boolean;
  valid?: boolean;
}

export type StepperOrientation = 'horizontal' | 'vertical';
