import {
  Dialog,
  DialogActions,
  DialogContent,
  FormControlLabel,
  Grid,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { useFormik } from 'formik'
import type { MRT_Row } from 'material-react-table'
import { useMemo } from 'react'

import { CancelButton, SaveButton } from '@/components/Button'
import { DialogTitleWithExpand } from '@/components/dialogs/DialogTitleWithExpand'
import { API_ENDPOINTS } from '@/config/api'
import { OBJECT_LABELS } from '@/config/constants'
import { useDialogSetup } from '@/hooks/useDialogSetup'
import { useCreateRow, useEditRow } from '@/hooks/useTableActions'
import { getFieldHelperText, submitFormWithValidation } from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import type { TruckCreate, TruckProps, TruckUpdate } from '../types'

// Types

interface FormValues {
  truck_number: string
  license_plate: string
  make: string
  model: string
  /** Kept as text while editing so a half-typed year does not coerce to NaN. */
  model_year: string
  /** Decimals stay as text while editing; the API accepts the string. */
  capacity_gallons: string
  enabled: boolean
  notes: string
}

interface CreateTruckDialogProps {
  readonly action: 'create' | 'edit'
  readonly currentRecord?: MRT_Row<TruckProps>
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

// Validation

const validationSchema = Yup.object({
  truck_number: Yup.string()
    .trim()
    .required('Truck number is required')
    .max(32, 'Truck number is too long'),
  license_plate: Yup.string().trim().max(16, 'License plate is too long'),
  make: Yup.string().trim().max(64, 'Make is too long'),
  model: Yup.string().trim().max(64, 'Model is too long'),
  model_year: Yup.string()
    .trim()
    .matches(/^\d*$/, 'Model year must be a whole number')
    .test('year-range', 'Model year must be between 1980 and 2100', (value) => {
      if (!value) return true
      const year = Number(value)
      return year >= 1980 && year <= 2100
    }),
  capacity_gallons: yup.requiredGallons,
  enabled: Yup.boolean(),
  notes: yup.notes,
})

// Helpers

function getInitialValues(record?: TruckProps): FormValues {
  if (!record) {
    return {
      truck_number: '',
      license_plate: '',
      make: '',
      model: '',
      model_year: '',
      capacity_gallons: '',
      enabled: true,
      notes: '',
    }
  }
  return {
    truck_number: record.truck_number,
    license_plate: record.license_plate ?? '',
    make: record.make ?? '',
    model: record.model ?? '',
    model_year: record.model_year === null ? '' : String(record.model_year),
    capacity_gallons: record.capacity_gallons,
    enabled: record.enabled,
    notes: record.notes ?? '',
  }
}

const orNull = (value: string): string | null => (value.trim() === '' ? null : value.trim())

function buildUpdatePayload(values: FormValues): TruckUpdate {
  return {
    truck_number: values.truck_number.trim(),
    license_plate: orNull(values.license_plate)?.toUpperCase() ?? null,
    make: orNull(values.make),
    model: orNull(values.model),
    model_year: values.model_year.trim() === '' ? null : Number(values.model_year),
    capacity_gallons: values.capacity_gallons.trim(),
    enabled: values.enabled,
    notes: orNull(values.notes),
  }
}

function buildCreatePayload(values: FormValues): TruckCreate {
  const update = buildUpdatePayload(values)
  return {
    truck_number: update.truck_number!,
    license_plate: update.license_plate,
    make: update.make,
    model: update.model,
    model_year: update.model_year,
    capacity_gallons: update.capacity_gallons!,
    enabled: update.enabled!,
    notes: update.notes,
  }
}

// Component

export default function CreateTruckDialog({
  action,
  currentRecord,
  open,
  onClose,
  onSuccess,
}: CreateTruckDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen, enqueueSnackbar } =
    useDialogSetup()

  const { mutateAsync: createTruck, isPending: isCreating } = useCreateRow<TruckProps, TruckCreate>(
    {
      path: API_ENDPOINTS.trucks.one,
      object: OBJECT_LABELS.TRUCK,
      snackbar: enqueueSnackbar,
      onSuccess,
    }
  )

  const { mutateAsync: editTruck, isPending: isEditing } = useEditRow<TruckProps, TruckUpdate>({
    path: API_ENDPOINTS.trucks.one,
    object: OBJECT_LABELS.TRUCK,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const isSaving = isCreating || isEditing
  const isEdit = action === 'edit'

  const initialValues = useMemo(() => getInitialValues(currentRecord?.original), [currentRecord])

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        if (isEdit && currentRecord) {
          await editTruck({ pid: currentRecord.original.pid, payload: buildUpdatePayload(values) })
        } else {
          await createTruck(buildCreatePayload(values))
        }
        handleClose()
      } catch {
        // apiFetch has shown the error; keep the dialog open so the user can fix the form.
      }
    },
  })

  const handleClose = () => {
    formik.resetForm()
    onClose()
  }

  const textField = (
    name: Exclude<keyof FormValues, 'enabled'>,
    label: string,
    options: {
      required?: boolean
      helper?: string
      autoFocus?: boolean
      multiline?: boolean
      uppercase?: boolean
      inputMode?: 'text' | 'decimal' | 'numeric'
      adornment?: string
    } = {}
  ) => (
    <TextField
      id={`truck-${name}`}
      name={name}
      label={label}
      fullWidth
      variant='outlined'
      required={options.required}
      autoFocus={options.autoFocus}
      multiline={options.multiline}
      rows={options.multiline ? 3 : undefined}
      value={formik.values[name]}
      onChange={(e) => {
        const value = options.uppercase ? e.target.value.toUpperCase() : e.target.value
        void formik.setFieldValue(name, value)
      }}
      onBlur={formik.handleBlur}
      error={Boolean(formik.touched[name] && formik.errors[name])}
      helperText={getFieldHelperText(
        Boolean(formik.touched[name]),
        formik.errors[name],
        options.helper
      )}
      autoComplete='off'
      slotProps={{
        htmlInput: { 'aria-label': label, 'inputMode': options.inputMode },
        input: options.adornment
          ? {
              endAdornment: (
                <Typography variant='body2' color='text.secondary'>
                  {options.adornment}
                </Typography>
              ),
            }
          : undefined,
      }}
    />
  )

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth='md'
      fullScreen={fullScreen}
      disableRestoreFocus
      data-testid='trucks-create-dialog'
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {isEdit ? `Edit Truck ${currentRecord?.original.truck_number ?? ''}` : 'Create Truck'}
      </DialogTitleWithExpand>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('truck_number', 'Truck Number', {
              required: true,
              autoFocus: true,
              helper: 'Fleet number painted on the truck',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('license_plate', 'License Plate', {
              uppercase: true,
              helper: 'Registration plate',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('capacity_gallons', 'Capacity', {
              required: true,
              inputMode: 'decimal',
              adornment: 'gal',
              helper: 'Maximum gallons the truck can carry',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>{textField('make', 'Make')}</Grid>
          <Grid size={{ xs: 12, sm: 4 }}>{textField('model', 'Model')}</Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            {textField('model_year', 'Model Year', { inputMode: 'numeric' })}
          </Grid>
          <Grid size={12}>
            {textField('notes', 'Notes', {
              multiline: true,
              helper: 'Maintenance history, quirks, anything a dispatcher should know',
            })}
          </Grid>
          <Grid size={12} sx={{ display: 'flex', alignItems: 'center' }}>
            <FormControlLabel
              control={
                <Switch
                  id='truck-enabled'
                  checked={formik.values.enabled}
                  onChange={(e) => void formik.setFieldValue('enabled', e.target.checked)}
                />
              }
              label='In service and available for deliveries'
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isSaving} />
        <SaveButton onClick={() => void submitFormWithValidation(formik)} disabled={isSaving} />
      </DialogActions>
    </Dialog>
  )
}
