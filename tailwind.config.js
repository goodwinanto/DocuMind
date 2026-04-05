/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        docLight: "#f4f4f5", // near-white surfaces
        docDark: "#18181b",
        docBorder: "#e4e4e7",
        docDarkBorder: "#27272a",
        docPdf: "#E24B4A",
        docGreen: "#1D9E75",
        docBlue: "#3b82f6",
      },
      fontFamily: {
        mono: ['"DM Mono"', 'monospace'],
        display: ['"Fraunces"', 'serif'],
      }
    },
  },
  plugins: [],
}
