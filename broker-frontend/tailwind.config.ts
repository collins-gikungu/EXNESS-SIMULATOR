import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#141d22',
        navy: '#0a1122',
        brand: { DEFAULT: '#ffe600', dark: '#e8d000' },
      },
    },
  },
  plugins: [],
};
export default config;
