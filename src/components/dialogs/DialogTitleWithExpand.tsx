import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen'
import OpenInFullIcon from '@mui/icons-material/OpenInFull'
import { DialogTitle, IconButton, Tooltip } from '@mui/material'
import type { ReactNode } from 'react'

import { TOOLTIP_MESSAGES } from '@/config/ui'

interface DialogTitleWithExpandProps {
  readonly children: ReactNode
  readonly autoFullScreen: boolean
  readonly manualFullScreen: boolean
  readonly onToggleFullScreen: () => void
  readonly actions?: ReactNode
}

// Dialog title with an optional fullscreen toggle (hidden when the dialog is already
// fullscreen because of the viewport). Pair with useDialogSetup.

export function DialogTitleWithExpand({
  children,
  autoFullScreen,
  manualFullScreen,
  onToggleFullScreen,
  actions,
}: DialogTitleWithExpandProps) {
  return (
    <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {children}
      <div style={{ flexGrow: 1 }} />
      {actions}
      {!autoFullScreen ? (
        <Tooltip
          title={manualFullScreen ? TOOLTIP_MESSAGES.EXIT_FULLSCREEN : TOOLTIP_MESSAGES.FULLSCREEN}
        >
          <IconButton size='small' onClick={onToggleFullScreen} sx={{ ml: 'auto', p: 0.5 }}>
            {manualFullScreen ? (
              <CloseFullscreenIcon fontSize='small' />
            ) : (
              <OpenInFullIcon fontSize='small' />
            )}
          </IconButton>
        </Tooltip>
      ) : null}
    </DialogTitle>
  )
}
