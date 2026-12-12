import { useMediaQuery, useTheme } from '@mui/material'
import { useSnackbar } from 'notistack'
import { useState } from 'react'

import { useSiteContext } from '@/hooks/useSiteContext'

// Common setup for Create/Edit/View dialogs: fullscreen below the md breakpoint,
// a manual fullscreen toggle above it, plus the site config and snackbar.

export function useDialogSetup() {
  const theme = useTheme()
  const autoFullScreen = useMediaQuery(theme.breakpoints.down('md'))
  const { site } = useSiteContext()
  const { enqueueSnackbar } = useSnackbar()
  const [manualFullScreen, setManualFullScreen] = useState(false)

  return {
    theme,
    fullScreen: autoFullScreen || manualFullScreen,
    autoFullScreen,
    manualFullScreen,
    toggleFullScreen: () => setManualFullScreen((prev) => !prev),
    site,
    enqueueSnackbar,
  }
}
