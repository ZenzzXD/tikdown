/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: '#191919',
        darker: '#121212',
        accent: '#fe2c55', // Warna merah TikTok untuk aksen
        accentHover: '#e02448',
      },
    },
  },
  plugins: [],
}
