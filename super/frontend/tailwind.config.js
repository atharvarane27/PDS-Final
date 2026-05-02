/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        appBg: "#E8F1F8",
        sidebar: "#122A4E",
        sidebarActive: "#1F74FF",
        surface: "#FFFFFF",
        primary: "#1F74FF",
        secondary: "#122A4E",
        accentPurple: "#A65EFA",
        accentOrange: "#F27A3A",
        textDark: "#1A202C",
        textGray: "#718096",
      },
      boxShadow: {
        'soft': '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.01)',
      }
    },
  },
  plugins: [],
}
