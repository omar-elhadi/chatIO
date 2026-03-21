/**
 * Theme Configuration
 * Centralized theme constants matching globals.css and DESIGN_SYSTEM.md
 */

export const theme = {
  colors: {
    // Primary Brand Colors
    primary: "#7289DA",
    success: "#43B581",
    warning: "#FAA61A",
    danger: "#F04747",

    // Background Colors
    background: {
      primary: "#36393F",
      secondary: "#2C2F33",
      tertiary: "#23272A",
      surface: "#404249",
    },

    // Text Colors
    text: {
      primary: "#FFFFFF",
      secondary: "#B9BBBE",
      tertiary: "#72767D",
      muted: "#4F545C",
    },

    // Status Colors
    status: {
      online: "#43B581",
      away: "#FAA61A",
      offline: "#4F545C",
      dnd: "#F04747",
      typing: "#7289DA",
    },

    // Semantic Backgrounds
    semantic: {
      errorBg: "#FFB3B3",
      successBg: "#D4EDDA",
      warningBg: "#FFF3CD",
      infoBg: "#D1ECF1",
    },
  },

  // Spacing Scale (8px base unit)
  spacing: {
    "2xs": "2px",
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "32px",
    "2xl": "40px",
    "3xl": "48px",
    "4xl": "56px",
    "5xl": "64px",
  } as const,

  // Typography
  typography: {
    fontFamily: {
      sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif",
      mono: "'Fira Code', 'Monaco', 'Menlo', monospace",
    },

    // Font Sizes
    fontSize: {
      caption: "11px",
      xs: "12px",
      sm: "14px",
      base: "16px",
      lg: "20px",
      xl: "24px",
      "2xl": "28px",
      "3xl": "32px",
    } as const,

    // Font Weights
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },

    // Line Heights
    lineHeight: {
      tight: 1.2,
      normal: 1.4,
      relaxed: 1.5,
      loose: 1.6,
    },

    // Letter Spacing
    letterSpacing: {
      tight: "-0.5px",
      normal: "0px",
      loose: "1px",
    },
  },

  // Border Radius
  borderRadius: {
    sm: "4px",
    md: "6px",
    lg: "8px",
    xl: "12px",
    "2xl": "16px",
    full: "9999px",
  },

  // Shadows
  shadow: {
    xs: "0 1px 2px rgba(0, 0, 0, 0.05)",
    sm: "0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)",
    md: "0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)",
    xl: "0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)",
  },

  // Transitions
  transition: {
    fast: "150ms cubic-bezier(0.4, 0, 0.2, 1)",
    normal: "250ms cubic-bezier(0.4, 0, 0.2, 1)",
    slow: "350ms cubic-bezier(0.4, 0, 0.2, 1)",
  },

  // Z-index Scale
  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },

  // Breakpoints (mobile-first)
  breakpoints: {
    mobile: "768px",
    tablet: "1024px",
    desktop: "1440px",
    large: "1920px",
  },

  // Component-specific values
  components: {
    button: {
      padding: {
        sm: "8px 12px",
        md: "12px 16px",
        lg: "16px 24px",
      },
      fontSize: {
        sm: "12px",
        md: "14px",
        lg: "16px",
      },
    },
    input: {
      padding: "12px 16px",
      fontSize: "14px",
      height: "40px",
    },
    modal: {
      padding: "32px",
      borderRadius: "8px",
      minWidth: "400px",
      maxWidth: "600px",
    },
    card: {
      padding: "24px",
      borderRadius: "8px",
      marginBottom: "16px",
    },
  },
} as const;

// Type exports for strict typing
export type Theme = typeof theme;
export type Colors = typeof theme.colors;
export type Spacing = typeof theme.spacing;
export type Typography = typeof theme.typography;
export type BorderRadius = typeof theme.borderRadius;
export type Shadow = typeof theme.shadow;
export type Transition = typeof theme.transition;
export type ZIndex = typeof theme.zIndex;

// Helper function to get CSS variable value
export const getCSSVariable = (path: string): string => {
  return `var(--${path.replace(/\./g, "-")})`;
};

// Example: getCSSVariable('color-primary') returns 'var(--color-primary)'
