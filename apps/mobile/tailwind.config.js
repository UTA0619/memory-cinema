/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cinema: {
          black: '#0a0a0a',
          gold: '#c9a84c',
          silver: '#8c8c8c',
          cream: '#f5f0e8',
        },
        emotion: {
          joy: '#FFD700',
          melancholy: '#6B8CAE',
          nostalgia: '#D4A574',
          anticipation: '#FF8C42',
          grief: '#4A4A6A',
          wonder: '#9B59B6',
          love: '#E74C3C',
        },
      },
      fontFamily: {
        cinematic: ['PlayfairDisplay_700Bold'],
        body: ['Inter_400Regular'],
        bodyBold: ['Inter_700Bold'],
      },
    },
  },
  plugins: [],
};
