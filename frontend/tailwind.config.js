/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: "#03000a", // Deep obsidian dark space
          glass: "rgba(10, 5, 20, 0.45)", // Semi-transparent glassmorphism overlay
          cyan: "#00f2fe", // Cyberpunk cyan glow
          purple: "#9b51e0", // Cyberpunk neon purple
          pink: "#ff007a", // Accent hot pink
          emerald: "#00f5a0", // Neon emerald green for tickets & confirmation
          card: "#0d091a",
          border: "rgba(255, 255, 255, 0.08)"
        }
      },
      boxShadow: {
        "cyan-glow": "0 0 15px rgba(0, 242, 254, 0.35)",
        "purple-glow": "0 0 15px rgba(155, 81, 224, 0.35)",
        "pink-glow": "0 0 15px rgba(255, 0, 122, 0.35)",
        "emerald-glow": "0 0 15px rgba(0, 245, 160, 0.35)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "spin-slow": "spin 8s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        }
      }
    },
  },
  plugins: [],
};
