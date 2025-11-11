// Responsive breakpoints and utilities

export const breakpoints = {
  xs: '0px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px'
}

// Responsive utility functions
export const isMobile = (width: number) => width < 768
export const isTablet = (width: number) => width >= 768 && width < 1024
export const isDesktop = (width: number) => width >= 1024

// Grid configurations for different screen sizes
export const gridConfigs = {
  // Dashboard cards
  dashboardCards: {
    mobile: 'grid-cols-1',
    tablet: 'grid-cols-2',
    desktop: 'grid-cols-4'
  },
  
  // Table columns
  tableColumns: {
    mobile: 'grid-cols-1',
    tablet: 'grid-cols-2',
    desktop: 'grid-cols-4'
  },
  
  // Form layouts
  formLayout: {
    mobile: 'grid-cols-1',
    tablet: 'grid-cols-2',
    desktop: 'grid-cols-3'
  },
  
  // Navigation items
  navigationItems: {
    mobile: 'flex-col space-y-2',
    tablet: 'flex-row space-x-4',
    desktop: 'flex-row space-x-6'
  }
}

// Responsive text sizes
export const textSizes = {
  heading: {
    mobile: 'text-2xl',
    tablet: 'text-3xl',
    desktop: 'text-4xl'
  },
  
  subheading: {
    mobile: 'text-lg',
    tablet: 'text-xl',
    desktop: 'text-2xl'
  },
  
  body: {
    mobile: 'text-sm',
    tablet: 'text-base',
    desktop: 'text-lg'
  },
  
  caption: {
    mobile: 'text-xs',
    tablet: 'text-sm',
    desktop: 'text-base'
  }
}

// Responsive spacing
export const spacing = {
  container: {
    mobile: 'px-4 py-6',
    tablet: 'px-6 py-8',
    desktop: 'px-8 py-12'
  },
  
  section: {
    mobile: 'py-8',
    tablet: 'py-12',
    desktop: 'py-16'
  },
  
  card: {
    mobile: 'p-4',
    tablet: 'p-6',
    desktop: 'p-8'
  }
}

// Responsive visibility classes
export const visibility = {
  mobileOnly: 'block md:hidden',
  tabletOnly: 'hidden md:block lg:hidden',
  desktopOnly: 'hidden lg:block',
  mobileAndTablet: 'block lg:hidden',
  tabletAndDesktop: 'hidden md:block'
}

// Hook for responsive values
export const useResponsiveValue = <T>(
  mobile: T,
  tablet: T,
  desktop: T,
  width: number
): T => {
  if (width < 768) return mobile
  if (width < 1024) return tablet
  return desktop
}
