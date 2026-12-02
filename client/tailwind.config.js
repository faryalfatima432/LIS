
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        blue: {
          50: "#fbf5fb",
          100: "#f3e5f3",
          200: "#e5c7e5",
          300: "#d3a0d3",
          400: "#b86db8",
          500: "#963b96",
          600: "#711871",
          700: "#5c155c",
          800: "#481448",
          900: "#391239",
          950: "#240824",
        },
        medical: {
          50: "#fbf5fb",
          100: "#f3e5f3",
          500: "#963b96",
          600: "#711871",
          700: "#5c155c",
          900: "#391239",
        },
      },
    },
  },
  plugins: [],
};
