/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Open Sans", "sans-serif"],
        Montserrat: ["Montserrat", "serif"],
      },
      colors: {
        inputColor: "#f1f1f1",
        accent: "#1D4D4F",
        accentlight: "#CADFB9",
        primary: "#7BAF50",
      },
    },
  },
  plugins: [],
};
