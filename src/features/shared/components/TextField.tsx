import { useId } from "react";

import { cx } from "@/features/shared/utils/cx";

import { textField } from "./TextField.style";
import type { TTextFieldProps } from "./TextField.type";

export function TextField({
  name,
  label,
  defaultValue,
  placeholder,
  error,
  className,
}: TTextFieldProps) {
  const id = useId();
  const errorId = useId();
  return (
    <div className={cx(textField.base, className)}>
      <label htmlFor={id} className={textField.label}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="text"
        inputMode="url"
        autoComplete="off"
        spellCheck={false}
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={textField.input}
      />
      {error && (
        <p id={errorId} className={textField.error}>
          {error}
        </p>
      )}
    </div>
  );
}
