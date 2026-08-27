/** @type {import('tailwindcss').Config} */

// Every color resolves through a CSS variable that holds space-separated RGB
// channels, so Tailwind opacity modifiers keep working across both themes.
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./app.html", "./src/**/*.{ts,tsx}"],
  theme: {
    // One radius scale. Panels 14, inner blocks 10, small controls pill.
    borderRadius: {
      none: "0",
      xs: "4px",
      sm: "6px",
      DEFAULT: "10px",
      md: "10px",
      lg: "14px",
      xl: "18px",
      "2xl": "22px",
      full: "9999px",
    },
    extend: {
      colors: {
        field: token("c-field"),
        canvas: token("c-canvas"),
        leaf: token("c-leaf"),
        leaf2: token("c-leaf-2"),
        edge: token("c-edge"),
        edgesoft: token("c-edge-soft"),
        ink: {
          DEFAULT: token("c-ink"),
          2: token("c-ink-2"),
          3: token("c-ink-3"),
          wash: token("c-ink-wash"),
        },
        moss: {
          DEFAULT: token("c-moss"),
          2: token("c-moss-2"),
          wash: token("c-moss-wash"),
        },
        flare: {
          DEFAULT: token("c-flare"),
          wash: token("c-flare-wash"),
        },
        onaccent: token("c-on-accent"),
      },
      fontFamily: {
        sans: [
          "Onest Variable",
          "Onest",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ["Geist Mono Variable", "Geist Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        "2xs": ["10.5px", { lineHeight: "1.2" }],
        xs: ["11.5px", { lineHeight: "1.35" }],
        sm: ["12.5px", { lineHeight: "1.4" }],
        base: ["14.5px", { lineHeight: "1.5" }],
        md: ["15.5px", { lineHeight: "1.45" }],
        lg: ["18px", { lineHeight: "1.3" }],
        xl: ["22px", { lineHeight: "1.15" }],
        "2xl": ["26px", { lineHeight: "1.05" }],
        "3xl": ["34px", { lineHeight: "1" }],
        "4xl": ["42px", { lineHeight: "0.96" }],
        // Landing only. The app column never grows past 4xl; the marketing
        // surface is wider and needs two display steps above it.
        "5xl": ["54px", { lineHeight: "0.96" }],
        "6xl": ["72px", { lineHeight: "0.92" }],
      },
      letterSpacing: {
        tightest: "-0.035em",
        tighter: "-0.025em",
        tight: "-0.015em",
        wide: "0.06em",
        field: "0.11em",
      },
      boxShadow: {
        // Floating surfaces only. Panels use hairlines instead, never both.
        float: "0 1px 1px -0.5px rgb(var(--sh) / 0.10), 0 8px 22px -12px rgb(var(--sh) / 0.30)",
        lift: "0 2px 4px -2px rgb(var(--sh) / 0.14), 0 18px 44px -18px rgb(var(--sh) / 0.36)",
        press: "inset 0 1px 2px 0 rgb(var(--sh) / 0.14)",
      },
      transitionTimingFunction: {
        exit: "cubic-bezier(0.4, 0, 1, 1)",
        enter: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      spacing: {
        gutter: "20px",
        tab: "62px",
      },
      maxWidth: {
        app: "440px",
        /** Landing sheet width. The vertical hairlines sit on this edge. */
        page: "1160px",
        read: "62ch",
      },
    },
  },
  plugins: [],
};
