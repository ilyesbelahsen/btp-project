/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#D86E3B",
          light: "#F5EDE7",
          dark: "#A84F2C",
        },
        brand: {
          DEFAULT: "#252823",
          muted: "#41443d",
          secondary: "#B9BAB2",
        },
        paper: "#F6F5F1",
        surface: "#FFFEFA",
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
        success: {
          DEFAULT: "#356345",
          light: "#E8F0E9",
        },
        danger: {
          DEFAULT: "#b42318",
          light: "#FCEBEA",
        },
        warning: {
          DEFAULT: "#8a5a00",
          light: "#F7EFD9",
        },
      },
      borderRadius: {
        md: "4px",
        lg: "8px",
        xl: "10px",
      },
    },
  },
  plugins: [],
};
