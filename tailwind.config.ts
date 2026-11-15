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
