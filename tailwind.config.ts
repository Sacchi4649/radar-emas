import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14213d",
        "ink-soft": "#4a5878",
        honey: "#f8b84e",
        "honey-soft": "#fff4db",
        mint: "#2fbf71",
        paper: "#f7f8fb",
      },
      boxShadow: {
        soft: "0 18px 50px rgba(20, 33, 61, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
