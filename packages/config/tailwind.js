/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cinematic core palette
        cinema: {
          black: "#0A0A0F",
          navy: "#0D1117",
          warm: "#1A1412",
          gold: "#C9A84C",
          cream: "#F5F0E8",
          silver: "#8A9BB0",
        },
        // Emotion palette
        emotion: {
          joy: "#FFD166",
          melancholy: "#6B8CBA",
          nostalgia: "#D4956A",
          anticipation: "#7BC67E",
          grief: "#8B7BA8",
          wonder: "#64CCC5",
          love: "#E87A8A",
        },
      },
      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
      },
      animation: {
        "film-grain": "grain 0.5s steps(1) infinite",
        "fade-cinema": "fadeCinema 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        grain: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "10%": { transform: "translate(-1%, -1%)" },
          "20%": { transform: "translate(1%, 1%)" },
          "30%": { transform: "translate(-1%, 1%)" },
          "40%": { transform: "translate(1%, -1%)" },
          "50%": { transform: "translate(-1%, 0%)" },
          "60%": { transform: "translate(0%, 1%)" },
          "70%": { transform: "translate(1%, 0%)" },
          "80%": { transform: "translate(0%, -1%)" },
          "90%": { transform: "translate(-1%, 1%)" },
        },
        fadeCinema: {
          from: { opacity: "0", transform: "scale(0.98)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

module.exports = config;
