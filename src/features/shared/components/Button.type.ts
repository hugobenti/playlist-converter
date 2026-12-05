import type { ReactNode } from "react";

import type { button } from "./Button.style";

export type TButtonProps = {
  type: "button" | "submit";
  children: ReactNode;
  disabled?: boolean;
  variant?: keyof typeof button.variant;
  className?: string;
  "aria-describedby"?: string;
};
