export type TMatchView =
  { kind: "link"; href: string; text: string; label: string } | { kind: "message"; text: string };
