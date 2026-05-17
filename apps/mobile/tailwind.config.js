/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        cinema: {
          black: "#000000",
          dark: "#0a0a0a",
          charcoal: "#1a1a1a",
          gold: "#c9a84c",
          cream: "#f5f0e8",
          red: "#8b1a1a",
        },
      },
      fontFamily: {
        sans: ["System"],
        mono: ["Courier"],
      },
    },
  },
  plugins: [],
};
