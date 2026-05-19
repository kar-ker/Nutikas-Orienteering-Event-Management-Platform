/**
 * Color and style configuration for the Orienteering Navigator app
 * Light theme focused
 */

export const colors = {
  // Neutral/Background colors
  background: {
    primary: "bg-white",
    secondary: "bg-slate-50",
    muted: "bg-slate-100",
  },

  // Text colors
  text: {
    primary: "text-slate-950",
    secondary: "text-slate-700",
    muted: "text-slate-500",
    light: "text-white",
    inverse: "text-slate-950",
  },

  // Border colors
  border: {
    primary: "border-slate-200",
    light: "border-slate-100",
    dark: "border-slate-300",
  },

  // Status colors - Ongoing
  status: {
    ongoing: {
      background: "bg-green-50",
      border: "border-green-200",
      text: "text-green-900",
      badge: "bg-green-200 text-green-900",
      heading: "text-green-700",
    },
    upcoming: {
      background: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-900",
      badge: "bg-blue-200 text-blue-900",
      heading: "text-blue-700",
    },
    past: {
      background: "bg-gray-50",
      border: "border-gray-200",
      text: "text-gray-900",
      badge: "bg-gray-200 text-gray-900",
      heading: "text-gray-700",
    },
  },

  // Alert/Message colors
  alert: {
    error: {
      background: "bg-red-50",
      border: "border-red-200",
      text: "text-red-900",
      badge: "text-red-700",
    },
    warning: {
      background: "bg-amber-50",
      border: "border-amber-200",
      text: "text-amber-900",
      line: "border-amber-200",
    },
    success: {
      background: "bg-emerald-50",
      border: "border-emerald-200",
      text: "text-emerald-900",
    },
    info: {
      background: "bg-slate-800",
      border: "border-slate-800",
      text: "text-white",
    },
  },

  // Button colors
  button: {
    primary: {
      background: "bg-slate-950",
      text: "text-white",
      border: "border-slate-950",
      hover: "hover:bg-slate-800",
      active: "border-slate-950 bg-slate-950",
    },
    secondary: {
      background: "bg-white",
      text: "text-slate-900",
      border: "border-slate-200",
      hover: "hover:bg-slate-100",
    },
  },

  // Input/Form colors
  form: {
    background: "bg-white",
    border: "border-slate-200",
    text: "text-slate-900",
    label: "text-slate-900",
    placeholder: "placeholder-slate-400",
    focus: "focus:border-slate-400",
  },

  // Card colors
  card: {
    background: "bg-white",
    border: "border-slate-200",
    shadow: "shadow-[0_24px_80px_rgba(15,23,42,0.08)]",
  },

  // Link colors
  link: {
    primary: "text-slate-950",
    underline: "underline-offset-4",
  },

  // Header/Navigation
  nav: {
    background: "bg-white/90",
    border: "border-slate-200/80",
    text: "text-slate-950",
    textSecondary: "text-slate-500",
  },
};

/**
 * Common class combinations for reusable patterns
 */
export const patterns = {
  // Cards
  card: `${colors.card.background} border rounded-lg p-6 transition-all hover:shadow-lg cursor-pointer ${colors.card.border}`,
  cardBase: `${colors.card.background} ${colors.card.border}`,

  // Buttons
  buttonPrimary: `rounded-full ${colors.button.primary.border} ${colors.button.primary.background} px-4 py-2 text-sm font-medium ${colors.button.primary.text} transition ${colors.button.primary.hover}`,
  buttonSecondary: `rounded-full border ${colors.button.secondary.border} ${colors.button.secondary.background} px-4 py-2 text-sm font-medium ${colors.button.secondary.text} transition ${colors.button.secondary.hover}`,

  // Form inputs
  input: `w-full rounded-2xl border ${colors.form.border} ${colors.form.background} px-4 py-3 ${colors.form.text} outline-none transition ${colors.form.focus}`,

  // Form labels
  label: `text-sm font-medium ${colors.form.label}`,

  // Headings
  h1: `text-4xl font-bold ${colors.text.primary} mb-12 text-center`,
  h2: `text-2xl font-bold mb-6`,
  h3: `text-xl font-semibold`,

  // Status badges
  badgeOngoing: `px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${colors.status.ongoing.badge}`,
  badgeUpcoming: `px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${colors.status.upcoming.badge}`,
  badgePast: `px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${colors.status.past.badge}`,
};

export default {
  colors,
  patterns,
};
