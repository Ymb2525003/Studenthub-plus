import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#07131f",
        foreground: "#f5f7fb",
        card: "#0d1d2d",
        border: "#1f3347",
        accent: "#00c2a8",
        accentSoft: "#0f766e",
        warning: "#f59e0b",
        danger: "#f87171",
        muted: "#94a3b8"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(0, 194, 168, 0.15), 0 25px 50px -12px rgba(0, 0, 0, 0.4)"
      },
      animation: {
        float: "float 8s ease-in-out infinite",
        fadeUp: "fadeUp 0.5s ease-out forwards"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" }
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0px)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
