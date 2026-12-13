import { createTheme, type ThemeOptions } from '@mui/material/styles'

// Brand colors. The logo mark (src/components/Logo.tsx, public/favicon.svg) is a
// vertical gradient from amber to ember; the primary palette is tuned from the
// same hue so the app bar title, buttons and links sit with it.
export const brand = {
  amber: '#FFB020',
  ember: '#E8401C',
  primaryLight: '#D9451C',
  primaryDark: '#FF8A4C',
}

// Shared options for both color schemes.
const base: ThemeOptions = {
  breakpoints: {
    values: { xs: 0, sm: 600, md: 600, lg: 1200, xl: 1536 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiMenu: { defaultProps: { slotProps: { paper: { elevation: 1 } } } },
    MuiPopover: { defaultProps: { slotProps: { paper: { elevation: 1 } } } },
    MuiAutocomplete: { defaultProps: { slotProps: { paper: { elevation: 1 } } } },
  },
}

// Toolpad accepts a { light, dark } pair and swaps the whole theme when the
// user toggles the mode. We use that instead of MUI's CSS-variables theme
// because Material React Table derives its colors from `theme.palette.mode`,
// which is always "light" under the CSS-variables provider.
export const theme = {
  light: createTheme({
    ...base,
    palette: { mode: 'light', primary: { main: brand.primaryLight } },
  }),
  dark: createTheme({ ...base, palette: { mode: 'dark', primary: { main: brand.primaryDark } } }),
}
