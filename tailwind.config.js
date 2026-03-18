/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}",],
  theme: {
    extend: {
      fontFamily: {
        gothic: ["Engravers Old English BT", "Old English Text MT", "serif"],
        kurale: ["Kurale", "serif"],
      },
      colors: {
        gradientTop: "#ffcab5",
        gradientBottom: "#ff5a4b",
      },
    },
  },
  plugins: [],
};
