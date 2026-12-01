import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#0b1220', brand: { DEFAULT: '#f5c400', dark: '#d9ac00' } },
    },
  },
  plugins: [],
};
export default config;
