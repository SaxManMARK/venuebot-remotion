export const palette = {
  porcelain: "#F4F0ED",
  agave: "#7C918A",
  plum: "#6A5A60",
  rose: "#D5A798",
  peach: "#FFE6B4",
  urbanGray: "#8C8D8E",
  cream: "#FFF6E4",
};

// Each token reads a CSS variable first, so a scoped look (e.g. .look-2027 in
// styles-2027-overrides.css) can swap the type without touching other films.
export const font = {
  heading: "var(--vb-title-face, 'Playfair Display'), 'Georgia', serif",
  subtitle: "var(--vb-title-face, 'Playfair Display'), 'Georgia', serif",
  body: "var(--vb-body-face, 'Inter'), 'Avenir Next', 'Helvetica Neue', Arial, sans-serif",
  callout: "var(--vb-body-face, 'Inter'), 'Avenir Next', 'Helvetica Neue', Arial, sans-serif",
  title: "var(--vb-title-face, 'Playfair Display'), 'Georgia', serif",
  /** Italic editorial lines: Playfair italic, or Instrument Serif in the 2027 look. */
  lead: "var(--vb-lead-face, 'Playfair Display'), 'Georgia', serif",
  /** Labels: Inter, or DM Mono in the 2027 look. */
  mono: "var(--vb-mono-face, 'Inter'), 'Courier New', monospace",
};

/** Stage ground behind every scene; the 2027 look sets it to white. */
export const ground = "var(--vb-ground, #F4F0ED)";
