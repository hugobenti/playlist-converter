export type TTextFieldProps = {
  name: string;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  /** Shown under the field; also marks the input invalid and links it via aria-describedby. */
  error?: string;
  className?: string;
};
