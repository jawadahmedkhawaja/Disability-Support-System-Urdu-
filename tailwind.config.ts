import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontSize: {
        xs: ["0.875rem", { lineHeight: "1.7" }],
        sm: ["0.95rem", { lineHeight: "1.75" }],
        base: ["1.125rem", { lineHeight: "1.85" }],
        lg: ["1.25rem", { lineHeight: "1.8" }],
        xl: ["1.4rem", { lineHeight: "1.7" }],
        "2xl": ["1.65rem", { lineHeight: "1.6" }],
        "3xl": ["1.95rem", { lineHeight: "1.5" }],
        "4xl": ["2.45rem", { lineHeight: "1.4" }],
        "5xl": ["2.8rem", { lineHeight: "1.35" }],
      },
      colors: {
        kp: {
          green: "#2d5f3e",
          darkGreen: "#1e462b",
          lightGreen: "#f1f9f4",
          borderGreen: "#cfe8d6",
          iconGreen: "#338a4e",
          gold: "#d4af37",
          cream: "#fdfbf0",
          creamBorder: "#d4c36a",
        },
      },
      fontFamily: {
        urdu: [
          "'Jameel Noori Nastaleeq'",
          "'Jameel-Noori'",
          "'JameelNooriNastaleeq'",
          "'Gulzar'",
          "'Noto Nastaliq Urdu'",
          "serif",
        ],
        sans: [
          "'Jameel Noori Nastaleeq'",
          "'Jameel-Noori'",
          "'JameelNooriNastaleeq'",
          "'Gulzar'",
          "'Noto Nastaliq Urdu'",
          "serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
