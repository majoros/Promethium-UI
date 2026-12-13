import { Divider, Grid, Paper, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { isValidElement } from 'react'

import { FALLBACK_MESSAGES } from '@/config/ui'

// Read-only field rendering for View dialogs. A page describes an object as a list
// of ViewField and FieldsRenderer lays them out: flat fields in a grid, fields with
// children as titled groups.

export interface ViewField {
  readonly label: string
  readonly value: unknown
  readonly type?: 'text' | 'boolean' | 'custom'
  readonly render?: () => ReactNode
  readonly size?: { xs: number; sm: number }
  /** Nested fields rendered as a titled group. */
  readonly children?: ViewField[]
}

type ViewFieldComponentProps = Omit<ViewField, 'children'>

export function ViewFieldComponent({
  label,
  value,
  type = 'text',
  render,
  size = { xs: 12, sm: 6 },
}: ViewFieldComponentProps) {
  const renderValue = (): ReactNode => {
    if (render) return render()
    if (value === null || value === undefined || value === '')
      return FALLBACK_MESSAGES.NOT_AVAILABLE

    switch (type) {
      case 'boolean':
        return value ? 'Yes' : 'No'
      case 'custom':
        return value as ReactNode
      default:
        if (isValidElement(value)) return value
        if (Array.isArray(value)) {
          if (value.length === 0) return FALLBACK_MESSAGES.NONE
          return (
            <Stack spacing={0.5} sx={{ maxHeight: 8 * 32, overflowY: 'auto', pr: 1 }}>
              {value.map((item, index) => (
                <Typography key={index} variant='body2'>
                  {typeof item === 'object' && item !== null ? JSON.stringify(item) : String(item)}
                </Typography>
              ))}
            </Stack>
          )
        }
        if (typeof value !== 'object') return String(value as string | number | boolean)
        return JSON.stringify(value)
    }
  }

  return (
    <Grid size={size}>
      <Typography variant='subtitle2' color='text.secondary'>
        {label}
      </Typography>
      <Typography variant='body2' component='div' sx={{ pl: 2 }}>
        {renderValue()}
      </Typography>
    </Grid>
  )
}

interface FieldGroupProps {
  readonly title: string
  readonly fields: ViewField[]
  readonly spacing?: number
}

export function FieldGroup({ title, fields, spacing = 2 }: FieldGroupProps) {
  return (
    <Paper variant='outlined' sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Typography variant='subtitle2' fontWeight='bold'>
          {title}
        </Typography>
        <Divider />
        <Grid container spacing={spacing}>
          {fields.map((field) => (
            <ViewFieldComponent key={field.label} {...field} />
          ))}
        </Grid>
      </Stack>
    </Paper>
  )
}

interface FieldsRendererProps {
  readonly fields: ViewField[]
  readonly spacing?: number
}

export function FieldsRenderer({ fields, spacing = 2 }: FieldsRendererProps) {
  const groupedFields = fields.filter((field) => field.children && field.children.length > 0)
  const flatFields = fields.filter((field) => !field.children || field.children.length === 0)

  return (
    <Stack spacing={spacing}>
      {flatFields.length > 0 ? (
        <Grid container spacing={spacing}>
          {flatFields.map((field) => (
            <ViewFieldComponent key={field.label} {...field} />
          ))}
        </Grid>
      ) : null}
      {groupedFields.map((field) => (
        <FieldGroup
          key={field.label}
          title={field.label}
          fields={field.children!}
          spacing={spacing}
        />
      ))}
    </Stack>
  )
}
