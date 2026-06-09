import type { Config } from 'tailwindcss';
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1a73e8', 50: '#e8f0fe', 100: '#d2e3fc', 200: '#a6c8f9', 300: '#79acf6', 400: '#4d91f3', 500: '#1a73e8', 600: '#1557b0', 700: '#0f3d78', 800: '#0a2640', 900: '#051220' },
        danger: { DEFAULT: '#dc2626', 50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5', 400: '#f87171', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c', 800: '#991b1b' },
        warning: { DEFAULT: '#f59e0b', 50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
        success: { DEFAULT: '#16a34a', 50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 400: '#4ade80', 500: '#22c55e', 600: '#16a34a' },
        surface: { DEFAULT: '#ffffff', dark: '#111827', darker: '#0f172a', card: '#1e293b', border: '#334155' },
      },
    },
  },
  plugins: [],
};
export default config;
