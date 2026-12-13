import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import InfoIcon from '@mui/icons-material/Info'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import { IconButton, Menu, MenuItem, Stack, Tooltip } from '@mui/material'
import type { MRT_Row, MRT_RowData } from 'material-react-table'
import type { MouseEvent, ReactNode } from 'react'
import { useState } from 'react'

import type { ActionConfig, MoreAction } from '@/config/constants'
import { DISABLED_MESSAGES, TOOLTIP_MESSAGES } from '@/config/ui'

interface RowActionsProps<T extends MRT_RowData> {
  readonly row: MRT_Row<T>
  readonly onView?: (row: MRT_Row<T>) => void
  readonly onEdit?: (row: MRT_Row<T>) => void
  readonly onDelete?: (row: MRT_Row<T>) => void
  readonly view?: ActionConfig
  readonly edit?: ActionConfig
  readonly delete?: ActionConfig
  /** Extra icon buttons rendered between View and Edit. */
  readonly customActions?: ReactNode
  /** Items for the overflow menu (schedule, dispatch, void...). */
  readonly moreActions?: MoreAction[]
}

const defaultAction: ActionConfig = { show: true, disabled: false }

// The action buttons at the end of each table row: view, edit, delete and an
// overflow menu for lifecycle actions. Hide or disable any of them per row with the
// ActionConfig props (a disabled action shows why in its tooltip).

export function RowActions<T extends MRT_RowData>({
  row,
  onView,
  onEdit,
  onDelete,
  view = defaultAction,
  edit = defaultAction,
  delete: deleteAction = defaultAction,
  customActions,
  moreActions,
}: RowActionsProps<T>) {
  const viewConfig = { ...defaultAction, ...view }
  const editConfig = { ...defaultAction, ...edit }
  const deleteConfig = { ...defaultAction, ...deleteAction }

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const menuOpen = Boolean(anchorEl)

  const handleMenuClick = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => setAnchorEl(null)

  const getTooltip = (config: ActionConfig, defaultMessage: string) =>
    config.disabled ? (config.disabledMessage ?? DISABLED_MESSAGES.NOT_SUPPORTED) : defaultMessage

  return (
    <Stack direction='row' spacing={0.5} sx={{ width: 'fit-content' }}>
      {viewConfig.show ? (
        <Tooltip
          arrow
          placement='left'
          title={getTooltip(viewConfig, TOOLTIP_MESSAGES.VIEW_DETAILS)}
        >
          <span>
            <IconButton
              size='small'
              color='default'
              disabled={viewConfig.disabled}
              onClick={() => onView?.(row)}
              sx={viewConfig.disabled ? { opacity: 0.5 } : undefined}
              data-testid='row-btn-view'
            >
              <InfoIcon />
            </IconButton>
          </span>
        </Tooltip>
      ) : null}

      {customActions}

      {editConfig.show ? (
        <Tooltip arrow placement='left' title={getTooltip(editConfig, TOOLTIP_MESSAGES.EDIT)}>
          <span>
            <IconButton
              size='small'
              color='info'
              disabled={editConfig.disabled}
              onClick={() => onEdit?.(row)}
              sx={editConfig.disabled ? { opacity: 0.5 } : undefined}
              data-testid='row-btn-edit'
            >
              <EditIcon />
            </IconButton>
          </span>
        </Tooltip>
      ) : null}

      {deleteConfig.show ? (
        <Tooltip arrow placement='right' title={getTooltip(deleteConfig, TOOLTIP_MESSAGES.DELETE)}>
          <span>
            <IconButton
              size='small'
              color='error'
              disabled={deleteConfig.disabled}
              onClick={() => onDelete?.(row)}
              sx={deleteConfig.disabled ? { opacity: 0.5 } : undefined}
              data-testid='row-btn-delete'
            >
              <DeleteIcon />
            </IconButton>
          </span>
        </Tooltip>
      ) : null}

      {moreActions && moreActions.length > 0 ? (
        <>
          <Tooltip arrow placement='right' title={TOOLTIP_MESSAGES.MORE}>
            <IconButton
              size='small'
              color='default'
              onClick={handleMenuClick}
              data-testid='row-btn-more'
            >
              <MoreVertIcon />
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={anchorEl}
            open={menuOpen}
            onClose={handleMenuClose}
            onClick={(e) => e.stopPropagation()}
          >
            {moreActions.map((action) => {
              const menuItem = (
                <MenuItem
                  key={action.label}
                  disabled={action.disabled}
                  onClick={() => {
                    action.handler()
                    handleMenuClose()
                  }}
                  sx={action.icon ? { display: 'flex', gap: 1 } : undefined}
                  data-testid={`row-menu-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {action.icon}
                  {action.label}
                </MenuItem>
              )
              return action.disabled && action.disabledMessage ? (
                <Tooltip key={action.label} title={action.disabledMessage} arrow placement='left'>
                  <span>{menuItem}</span>
                </Tooltip>
              ) : (
                menuItem
              )
            })}
          </Menu>
        </>
      ) : null}
    </Stack>
  )
}
