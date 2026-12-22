/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#b6532f",
          light: "#f5ede7",
          dark: "#8a3f25",
        },
        brand: {
          DEFAULT: "#252823",
          muted: "#41443d",
        },
        paper: "#f6f5f1",
        surface: "#fffefa",
        stone: {
          50: "#f6f5f1",
          100: "#ecebe5",
          200: "#deded6",
          300: "#d5d4cd",
          400: "#a7a89f",
          500: "#74766e",
          600: "#5a5d55",
          700: "#41443d",
          800: "#33362f",
          900: "#252823",
          950: "#252823",
        },
        gray: {
          50: "#f6f5f1",
          100: "#ecebe5",
          200: "#deded6",
          300: "#d5d4cd",
          400: "#a7a89f",
          500: "#74766e",
          600: "#5a5d55",
          700: "#41443d",
          800: "#33362f",
          900: "#252823",
        },
        success: {
          DEFAULT: "#356345",
          light: "#e8f0e9",
        },
        danger: {
          DEFAULT: "#b42318",
          light: "#fcebea",
        },
        warning: {
          DEFAULT: "#8a5a00",
          light: "#f7efd9",
        },
      },
    },
  },
  plugins: [],
};
