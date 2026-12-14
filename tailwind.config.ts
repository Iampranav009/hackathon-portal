import type { Config } from "tailwindcss";

const config: Config = {
  // Dark mode is class-based and no page ever adds the .dark class, so the
  // site is consistently light-only. One Neubrutalism theme everywhere:
  // paper background, black outlines, flat primary fills, hard shadows.
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        nb: {
          yellow: "#FFEB3B",
          red: "#FF5252",
          blue: "#2196F3",
          black: "#000000",
          green: "#4CAF50",
          orange: "#FF9800",
          paper: "#FFFBEB",
        },
      },
      fontFamily: {
        sans: ["var(--font-space-grotesk)", "Space Grotesk", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        // Hard offset shadows, no blur.
        "nb-sm": "2px 2px 0 0 #000",
        nb: "4px 4px 0 0 #000",
        "nb-md": "6px 6px 0 0 #000",
        "nb-lg": "8px 8px 0 0 #000",
      },
      borderRadius: {
        // Sharp corners everywhere.
        lg: "0",
        md: "0",
        sm: "0",
      },
    },
  },
  plugins: [],
};
export default config;
