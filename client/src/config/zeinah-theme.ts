/**
 * Zeinah ERP - Brand Theme Configuration
 * Professional accounting system for UAE businesses
 */

export const ZeinahTheme = {
  brand: {
    name: "Zeinah ERP",
    tagline: "AI-Powered Accounting for UAE Businesses",
    description: "Complete Enterprise Resource Planning solution by AFAQ Al Ain",
  },

  colors: {
    primary: {
      main: "#0D9488", // Teal
      light: "#14B8A6",
      lighter: "#2DD4BF",
      dark: "#0F766E",
      darker: "#134E4A",
    },
    secondary: {
      main: "#06B6D4", // Cyan
      light: "#22D3EE",
      lighter: "#67E8F9",
      dark: "#0891B2",
      darker: "#164E63",
    },
    accent: {
      success: "#10B981",
      warning: "#F59E0B",
      error: "#EF4444",
      info: "#3B82F6",
    },
    neutral: {
      white: "#FFFFFF",
      light: "#F8FAFC",
      lighter: "#F1F5F9",
      gray: "#94A3B8",
      dark: "#1E293B",
      darker: "#0F172A",
    },
  },

  typography: {
    fontFamily: {
      sans: "'Inter', 'Segoe UI', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    sizes: {
      xs: "0.75rem",
      sm: "0.875rem",
      base: "1rem",
      lg: "1.125rem",
      xl: "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem",
    },
  },

  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem",
    "3xl": "4rem",
  },

  borderRadius: {
    sm: "0.375rem",
    md: "0.5rem",
    lg: "0.75rem",
    xl: "1rem",
    full: "9999px",
  },

  shadows: {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
  },

  gradients: {
    primary: "linear-gradient(135deg, #0D9488 0%, #06B6D4 100%)",
    primaryReverse: "linear-gradient(135deg, #06B6D4 0%, #0D9488 100%)",
    dark: "linear-gradient(135deg, #0F766E 0%, #0891B2 100%)",
    light: "linear-gradient(135deg, #2DD4BF 0%, #67E8F9 100%)",
  },
};

export default ZeinahTheme;

