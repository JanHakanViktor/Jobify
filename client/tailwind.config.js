/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        fog: "#f5f7f8",
        pine: "#165a4a",
        coral: "#d86f45",
        skyglass: "#dfeff4"
      },
      boxShadow: {
        soft: "0 12px 30px rgba(23, 32, 38, 0.08)"
      }
    }
  },
  plugins: []
};
