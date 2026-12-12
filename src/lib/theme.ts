import { createTheme, type ThemeOptions } from '@mui/material/styles'

// Shared options for both color schemes.
const base: ThemeOptions = {
  breakpoints: {
    values: { xs: 0, sm: 600, md: 600, lg: 1200, xl: 1536 },
  },
}

// Toolpad accepts a { light, dark } pair and swaps the whole theme when the
// user toggles the mode. We use that instead of MUI's CSS-variables theme
// because Material React Table derives its colors from `theme.palette.mode`,
// which is always "light" under the CSS-variables provider.
export const theme = {
  light: createTheme({ ...base, palette: { mode: 'light' } }),
  dark: createTheme({ ...base, palette: { mode: 'dark' } }),
}
