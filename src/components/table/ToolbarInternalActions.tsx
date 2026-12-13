import { Box } from '@mui/material'
import type { MRT_RowData, MRT_TableInstance } from 'material-react-table'
import {
  MRT_ShowHideColumnsButton,
  MRT_ToggleDensePaddingButton,
  MRT_ToggleFiltersButton,
  MRT_ToggleFullScreenButton,
} from 'material-react-table'
import type { ReactNode } from 'react'

interface ToolbarInternalActionsProps<T extends MRT_RowData> {
  readonly table: MRT_TableInstance<T>
  /** Controls rendered before the built-in MRT buttons, e.g. a scope toggle. */
  readonly children?: ReactNode
}

// The right-hand toolbar buttons. Use via renderToolbarInternalActions when a table
// needs something next to MRT's own filter/columns/density/fullscreen buttons.

export function ToolbarInternalActions<T extends MRT_RowData>({
  table,
  children,
}: ToolbarInternalActionsProps<T>) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
      {children}
      <MRT_ToggleFiltersButton table={table} />
      <MRT_ShowHideColumnsButton table={table} />
      <MRT_ToggleDensePaddingButton table={table} />
      <MRT_ToggleFullScreenButton table={table} />
    </Box>
  )
}
