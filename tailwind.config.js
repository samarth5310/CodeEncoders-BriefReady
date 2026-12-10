/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: "var(--black)",
        accent: "var(--red)",
        page: "var(--gray)",
        surface: "var(--white)",
        line: "var(--rule)",
        ink: "var(--black)",
        muted: "var(--text-muted)",
        ok: "var(--ok-text)",
        okbg: "var(--soft-bg)",
        okline: "var(--ok-text)",
        warn: "var(--warn-text)",
        warnbg: "var(--soft-bg)",
        warnline: "var(--warn-text)",
        bad: "var(--bad-text)",
        badbg: "var(--soft-bg)",
        badline: "var(--red)",
      },
      fontSize: {
        h1: ["60px", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "700" }],
        h2: ["24px", { lineHeight: "1.25", letterSpacing: "-0.01em", fontWeight: "700" }],
        body: ["16px", { lineHeight: "1.55", fontWeight: "400" }],
        small: ["14px", { lineHeight: "1.5", fontWeight: "400" }],
        lead: ["20px", { lineHeight: "1.5", fontWeight: "400" }],
      },
      spacing: {
        1.5: "6px",
      },
      borderRadius: {
        card: "0",
        btn: "0",
      },
      boxShadow: {
        card: "none",
        soft: "none",
      },
      fontFamily: {
        sans: ["Helvetica Neue", "Helvetica", "Inter", "Arial", "sans-serif"],
      },
    },
  },
  plugins: [],
};
