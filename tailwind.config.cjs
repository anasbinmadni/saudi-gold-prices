/** @type {import('tailwindcss').Config} */
const colors = require('tailwindcss/colors');

module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Warm grays derived from the ink colour (stone: 50 = #FAFAF9, 200 = #E7E5E4,
        // 600 = #57534E, 900 = #1C1917), so every existing gray-* class stays on palette.
        gray: colors.stone,
        canvas: '#FAFAF9',
        surface: '#FFFFFF',
        line: '#E7E5E4',
        ink: '#1C1917',
        muted: '#57534E',
        accent: {
          DEFAULT: '#B45309',
          dark: '#92400E',
          soft: '#FBF6EF', // faint tint for the one highlighted row/card only
        },
        // Price direction only (today vs yesterday). Muted on purpose.
        up: '#3F6F52',
        down: '#9F3A32',
      },
      maxWidth: {
        content: '1100px',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', '"IBM Plex Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'Tahoma', 'sans-serif'],
        latin: ['"IBM Plex Sans"', '"IBM Plex Sans Arabic"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
