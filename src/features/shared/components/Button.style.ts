import { cx } from "@/features/shared/utils/cx";

const shared =
  "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium focus-visible:outline-focus";

export const button = {
  base: shared,
  variant: {
    primary: cx(
      "bg-accent text-on-accent hover:bg-accent-hover",
      "disabled:border disabled:border-line disabled:bg-surface disabled:text-muted",
    ),
    secondary: cx(
      "border border-muted bg-surface text-fg hover:bg-bg",
      "disabled:border-line disabled:text-muted",
    ),
  },
};
