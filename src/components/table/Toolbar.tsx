import AddIcon from '@mui/icons-material/Add'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import RefreshIcon from '@mui/icons-material/Refresh'
import { Box, Button, Chip, IconButton, Menu, MenuItem, Stack, Tooltip } from '@mui/material'
import { download, generateCsv, mkConfig } from 'export-to-csv'
import type { MRT_RowData, MRT_TableInstance } from 'material-react-table'
import type { ReactNode } from 'react'
import { useState } from 'react'

import { TOOLTIP_MESSAGES } from '@/config/ui'
import { flattenObject } from '@/utils/utils'

export interface FilterChip {
  label: string
  value: string
  onDelete: () => void
}

interface ToolbarProps<T extends MRT_RowData> {
  readonly table: MRT_TableInstance<T>
  readonly refetch?: () => Promise<unknown>
  readonly showRefetchButton?: boolean
  readonly showCreateButton?: boolean
  readonly showExportButtons?: boolean
  /** Singular object name, for the create button label and the CSV filename. */
  readonly objectName?: string
  readonly createLabel?: string
  readonly onCreate?: () => void
  /** Active filters shown as deletable chips, e.g. "Customer: Jane Doe" from a deep link. */
  readonly filterChips?: FilterChip[]
  /** Extra controls rendered after the refresh/export buttons. */
  readonly extraActions?: ReactNode
}

type CsvRow = Record<string, string | number | boolean | null | undefined>

// The custom actions in a table's top toolbar: refresh, CSV export, and create.
// Call it from renderTopToolbarCustomActions.

export function Toolbar<T extends MRT_RowData>({
  table,
  refetch,
  showRefetchButton = true,
  showCreateButton = true,
  showExportButtons = true,
  objectName = '',
  createLabel,
  onCreate,
  filterChips = [],
  extraActions,
}: ToolbarProps<T>): ReactNode {
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null)

  const handleExportData = (rows: T[], visibleOnly: boolean) => {
    const csvConfig = mkConfig({
      fieldSeparator: ',',
      decimalSeparator: '.',
      useKeysAsHeaders: true,
      filename: `${objectName || 'export'}_${new Date().toISOString().split('T')[0]}`,
    })
    const flattened: CsvRow[] = rows.map((row) => flattenObject(row as Record<string, unknown>))
    const visibleIds = table
      .getVisibleLeafColumns()
      .filter((col) => !col.id.startsWith('mrt-'))
      .map((col) => col.id)
    const exportRows = visibleOnly
      ? flattened.map((row) =>
          Object.fromEntries(
            Object.entries(row).filter(([key]) =>
              visibleIds.some((id) => key === id || key.startsWith(`${id}.`))
            )
          )
        )
      : flattened
    const csv = generateCsv(csvConfig)(exportRows as Record<string, string | number | boolean>[])
    download(csvConfig)(csv)
    setExportAnchorEl(null)
  }

  const hasData = table.getPrePaginationRowModel().rows.length > 0

  return (
    <Stack direction='row' spacing={1} alignItems='center' sx={{ flexWrap: 'wrap' }}>
      {showRefetchButton ? (
        <Tooltip arrow title={TOOLTIP_MESSAGES.REFRESH_DATA}>
          <IconButton onClick={() => void refetch?.()} data-testid='toolbar-btn-refresh'>
            <RefreshIcon color='primary' />
          </IconButton>
        </Tooltip>
      ) : null}

      {showExportButtons ? (
        <>
          <Tooltip arrow title={TOOLTIP_MESSAGES.EXPORT_DATA}>
            <span>
              <IconButton
                disabled={!hasData}
                onClick={(e) => setExportAnchorEl(e.currentTarget)}
                data-testid='toolbar-btn-export'
              >
                <FileDownloadIcon color={hasData ? 'primary' : 'disabled'} />
              </IconButton>
            </span>
          </Tooltip>
          <Menu
            anchorEl={exportAnchorEl}
            open={Boolean(exportAnchorEl)}
            onClose={() => setExportAnchorEl(null)}
          >
            <MenuItem
              onClick={() =>
                handleExportData(
                  table.getRowModel().rows.map((row) => row.original),
                  true
                )
              }
            >
              Export Visible Columns
            </MenuItem>
            <MenuItem
              onClick={() =>
                handleExportData(
                  table.getRowModel().rows.map((row) => row.original),
                  false
                )
              }
            >
              Export All Columns
            </MenuItem>
          </Menu>
        </>
      ) : null}

      {extraActions}

      {filterChips.length > 0 ? (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {filterChips.map((chip) => (
            <Chip
              key={chip.value}
              label={chip.label}
              onDelete={chip.onDelete}
              color='secondary'
              size='small'
              title={chip.value}
            />
          ))}
        </Box>
      ) : null}

      <Box sx={{ flexGrow: 1 }} />

      {showCreateButton ? (
        <Button
          variant='contained'
          onClick={() => (onCreate ? onCreate() : table.setCreatingRow(true))}
          startIcon={<AddIcon />}
          data-testid='toolbar-btn-create'
        >
          {createLabel ?? `Create ${objectName}`}
        </Button>
      ) : null}
    </Stack>
  )
}
