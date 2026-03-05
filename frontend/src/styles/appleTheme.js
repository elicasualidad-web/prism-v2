// Apple-inspired design system for PRISM
// Minimal, exclusive, refined

export const appleTheme = {
  // Colors - cool, sophisticated palette
  colors: {
    background: '#F5F5F7',      // Apple light gray background
    surface: '#FFFFFF',          // Pure white cards
    surfaceSecondary: '#FAFAFA', // Subtle secondary surface
    
    text: {
      primary: '#1D1D1F',        // Near black
      secondary: '#6E6E73',      // Apple gray
      tertiary: '#A1A1A6',       // Light gray
      inverse: '#FFFFFF',        // White on dark
    },
    
    accent: {
      blue: '#007AFF',           // Apple blue
      indigo: '#5856D6',         // Deep purple
      teal: '#5AC8FA',           // Fresh accent
      mint: '#00C7BE',           // Modern mint
    },
    
    border: '#E5E5EA',          // Subtle borders
    divider: '#F0F0F0',         // Light dividers
    
    // Semantic colors
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
  },
  
  // Typography - clean hierarchy
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif',
    
    sizes: {
      hero: '48px',      // Large headlines
      title1: '34px',    // Page titles
      title2: '28px',    // Section headers
      title3: '22px',    // Card titles
      headline: '17px',  // Emphasized text
      body: '16px',      // Regular text
      callout: '15px',   // Slightly smaller
      subhead: '14px',   // Labels
      footnote: '13px',  // Captions
      caption: '12px',   // Small text
    },
    
    weights: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.7,
    },
  },
  
  // Spacing - generous, breathable
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
    xxxl: '64px',
  },
  
  // Border radius - soft, rounded
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    full: '9999px',
  },
  
  // Shadows - subtle depth
  shadows: {
    sm: '0 1px 2px rgba(0,0,0,0.04)',
    md: '0 4px 12px rgba(0,0,0,0.08)',
    lg: '0 8px 24px rgba(0,0,0,0.12)',
    xl: '0 16px 48px rgba(0,0,0,0.16)',
    
    // Glassmorphism
    glass: '0 8px 32px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.1)',
  },
  
  // Transitions - smooth, refined
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '250ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '350ms cubic-bezier(0.4, 0, 0.2, 1)',
    spring: '500ms cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
};

// Utility classes for Apple-style components
export const appleClasses = {
  // Cards - floating, minimal
  card: `
    bg-white rounded-2xl
    shadow-[0_2px_8px_rgba(0,0,0,0.04)]
    hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]
    transition-all duration-300 ease-out
    border border-transparent
    hover:border-gray-100
  `,
  
  // Buttons - pill shape, minimal
  buttonPrimary: `
    bg-[#007AFF] text-white
    px-6 py-3 rounded-full
    font-medium text-[15px]
    hover:bg-[#0051D5]
    active:scale-[0.98]
    transition-all duration-200
    shadow-sm hover:shadow-md
  `,
  
  buttonSecondary: `
    bg-gray-100 text-[#1D1D1F]
    px-6 py-3 rounded-full
    font-medium text-[15px]
    hover:bg-gray-200
    active:scale-[0.98]
    transition-all duration-200
  `,
  
  buttonGhost: `
    bg-transparent text-[#007AFF]
    px-4 py-2 rounded-full
    font-medium text-[15px]
    hover:bg-[#007AFF]/10
    active:scale-[0.98]
    transition-all duration-200
  `,
  
  // Typography
  title: 'text-[28px] font-semibold text-[#1D1D1F] tracking-tight',
  subtitle: 'text-[17px] text-[#6E6E73] font-normal',
  body: 'text-[16px] text-[#1D1D1F] leading-relaxed',
  caption: 'text-[13px] text-[#A1A1A6] uppercase tracking-wide',
  
  // Navigation
  navItem: `
    flex items-center gap-3 px-4 py-3 rounded-xl
    text-[15px] font-medium
    text-[#6E6E73] hover:text-[#1D1D1F]
    hover:bg-gray-100/50
    transition-all duration-200
  `,
  navItemActive: `
    flex items-center gap-3 px-4 py-3 rounded-xl
    text-[15px] font-semibold
    text-[#007AFF] bg-[#007AFF]/10
    transition-all duration-200
  `,
  
  // Inputs - minimal, clean
  input: `
    w-full px-4 py-3 rounded-xl
    bg-gray-100 border-transparent
    text-[16px] text-[#1D1D1F]
    placeholder:text-[#A1A1A6]
    focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20
    transition-all duration-200
  `,
  
  // Lists
  listItem: `
    flex items-center justify-between
    px-4 py-4 rounded-xl
    hover:bg-gray-50
    transition-colors duration-200
  `,
  
  // Badges
  badge: `
    inline-flex items-center px-3 py-1 rounded-full
    text-[12px] font-medium
    bg-gray-100 text-[#6E6E73]
  `,
  
  // Dividers
  divider: 'h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent',
};

// Dark mode variant - softer, eye-friendly
export const appleThemeDark = {
  ...appleTheme,
  colors: {
    ...appleTheme.colors,
    // Warm, muted dark background (not pure black)
    background: '#1A1A1A',        // Soft dark gray instead of pure black
    surface: '#242424',            // Warm charcoal cards
    surfaceSecondary: '#2D2D2D',   // Slightly lighter for contrast
    surfaceElevated: '#323232',    // For elevated elements
    
    // Muted text colors - less harsh contrast
    text: {
      primary: '#E8E8E8',          // Soft white, not pure white
      secondary: '#A0A0A0',        // Warm gray
      tertiary: '#6B6B6B',         // Muted for less important text
      inverse: '#1A1A1A',          // For light backgrounds
      disabled: '#4A4A4A',         // Very muted for disabled states
    },
    
    // Softer borders and dividers
    border: '#3A3A3A',             // Subtle borders
    divider: '#2A2A2A',            // Very subtle dividers
    
    // Reduced saturation accent colors
    accent: {
      blue: '#5B8DEF',             // Softer blue (less saturated)
      indigo: '#7B7BD4',           // Muted purple
      teal: '#6BC4D6',             // Soft teal
      mint: '#5DD4C8',             // Gentle mint
    },
    
    // Semantic colors - softer
    success: '#6BCB77',            // Soft green
    warning: '#FFB366',            // Warm orange (less harsh)
    error: '#FF7B7B',              // Soft red (not bright)
  },
  
  // Dark mode specific shadows - softer glow instead of harsh shadows
  shadows: {
    sm: '0 1px 2px rgba(0,0,0,0.2)',
    md: '0 4px 12px rgba(0,0,0,0.3)',
    lg: '0 8px 24px rgba(0,0,0,0.4)',
    xl: '0 16px 48px rgba(0,0,0,0.5)',
    
    // Soft inner glow for dark mode
    glass: 'inset 0 1px 0 0 rgba(255,255,255,0.05), 0 8px 32px rgba(0,0,0,0.3)',
    
    // Soft glow for interactive elements
    glow: '0 0 20px rgba(91,141,239,0.15)',
  },
};
