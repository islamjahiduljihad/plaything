/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")], // NativeWind v4 এর জন্য বাধ্যতামূলক
  theme: {
    extend: {},
  },
  plugins: [],
}
