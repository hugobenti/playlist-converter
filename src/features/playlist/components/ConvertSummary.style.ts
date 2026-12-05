import { button } from "@/features/shared/components/Button.style";
import { cx } from "@/features/shared/utils/cx";

export const convertSummary = {
  base: "flex flex-col gap-3 rounded-md border border-line bg-surface px-4 py-4",
  heading: "text-base font-medium",
  links: "flex flex-wrap gap-3",
  link: cx(button.base, button.variant.primary),
  note: "text-sm text-muted",
  skeletonBar: "h-9 w-56 animate-pulse rounded-md bg-line",
};
