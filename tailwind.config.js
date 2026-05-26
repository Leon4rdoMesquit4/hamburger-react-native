/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./features/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#F97316",
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316",
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
        },
        ink: {
          DEFAULT: "#0F0F0F",
          muted: "#6B6B6B",
          subtle: "#A1A1A1",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          alt: "#F7F7F7",
        },
        danger: "#DC2626",
        success: "#16A34A",
      },
    },
  },
  plugins: [],
};
