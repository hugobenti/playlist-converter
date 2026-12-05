import { cx } from "@/features/shared/utils/cx";

import { button } from "./Button.style";
import type { TButtonProps } from "./Button.type";

export function Button({ variant = "primary", className, ...props }: TButtonProps) {
  return <button {...props} className={cx(button.base, button.variant[variant], className)} />;
}
