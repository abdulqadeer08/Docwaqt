import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0F5C34",
          light:   "#1A7A48",
          dark:    "#0A3E23",
          glow:    "rgba(15, 92, 52, 0.18)",
          50:      "#f0faf4",
          100:     "#d9f2e4",
          200:     "#b3e5ca",
          300:     "#78cfaa",
          400:     "#40b283",
          500:     "#1F9063",
          600:     "#0F5C34",
          700:     "#0A3E23",
          800:     "#082E1A",
          900:     "#062214",
        },
        accent: {
          DEFAULT: "#F59E0B",
          light:   "#FCD34D",
          dark:    "#D97706",
        },
        teal: {
          DEFAULT: "#0D9488",
          50:      "#f0fdfa",
          100:     "#ccfbf1",
          500:     "#14b8a6",
          600:     "#0D9488",
          700:     "#0f766e",
        },
        background: "#F8FAFC",
        card:       "#FFFFFF",
        border:     "#E2E8F0",
        muted: {
          DEFAULT:    "#64748B",
          foreground: "#94A3B8",
        },
        ring: "#0F5C34",
        destructive: {
          DEFAULT:    "#EF4444",
          foreground: "#FFFFFF",
        },
        success: {
          DEFAULT:    "#10B981",
          foreground: "#FFFFFF",
        },
        warning: {
          DEFAULT:    "#F59E0B",
          foreground: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "Inter", "sans-serif"],
        urdu: ["var(--font-noto-urdu)", "serif"],
      },
      borderRadius: {
        sm:   "0.375rem",
        DEFAULT: "0.5rem",
        md:   "0.5rem",
        lg:   "0.75rem",
        xl:   "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        xs:       "0 1px 2px 0 rgb(0 0 0 / 0.04)",
        sm:       "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        card:     "0 4px 12px -2px rgb(0 0 0 / 0.08), 0 2px 6px -2px rgb(0 0 0 / 0.04)",
        elevated: "0 12px 32px -4px rgb(0 0 0 / 0.12), 0 4px 12px -4px rgb(0 0 0 / 0.06)",
        glass:    "0 8px 32px 0 rgba(31, 38, 135, 0.06)",
        glow:     "0 0 0 3px rgba(15, 92, 52, 0.15)",
        "glow-lg": "0 4px 20px rgba(15, 92, 52, 0.25)",
      },
      animation: {
        "fade-in":    "fadeIn 0.4s ease-out",
        "slide-up":   "slideUp 0.4s ease-out",
        "slide-down": "slideDown 0.35s ease-out",
        "scale-in":   "scaleIn 0.25s ease-out",
        "float":      "floatY 3.5s ease-in-out infinite",
        "float-slow": "floatYSlow 5s ease-in-out infinite",
        shimmer:      "shimmer 2s linear infinite",
        pulse:        "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%":   { transform: "translateY(12px)", opacity: "0" },
          "100%": { transform: "translateY(0)",    opacity: "1" },
        },
        slideDown: {
          "0%":   { transform: "translateY(-12px)", opacity: "0" },
          "100%": { transform: "translateY(0)",      opacity: "1" },
        },
        scaleIn: {
          "0%":   { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)",    opacity: "1" },
        },
        floatY: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-12px)" },
        },
        floatYSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%":      { transform: "translateY(-18px) rotate(2deg)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition:  "200% 0" },
        },
      },
      backgroundImage: {
        "gradient-primary":
          "linear-gradient(135deg, #0F5C34 0%, #1A7A48 100%)",
        "gradient-hero":
          "linear-gradient(135deg, #062619 0%, #0F5C34 50%, #0D9488 100%)",
        "gradient-card":
          "linear-gradient(145deg, #ffffff 0%, #f0faf4 100%)",
        shimmer:
          "linear-gradient(90deg, #F1F5F9 25%, #E8EDF2 50%, #F1F5F9 75%)",
      },
    },
  },
  plugins: [],
};

export default config;
