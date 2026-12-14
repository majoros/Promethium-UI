import {
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { useFormik } from 'formik'
import type { MRT_Row } from 'material-react-table'
import { useMemo } from 'react'

import { CancelButton, SaveButton } from '@/components/Button'
import { DialogTitleWithExpand } from '@/components/dialogs/DialogTitleWithExpand'
import { API_ENDPOINTS } from '@/config/api'
import type { UserRole } from '@/config/constants'
import { OBJECT_LABELS, USER_ROLE_LABELS, UserRoles } from '@/config/constants'
import { DATE_DISPLAY_FORMAT } from '@/config/ui'
import { useDialogSetup } from '@/hooks/useDialogSetup'
import { useCreateRow, useEditRow } from '@/hooks/useTableActions'
import { personFullName } from '@/utils/formatting'
import type { Dayjs } from '@/utils/utils'
import { dayjs, getFieldHelperText, submitFormWithValidation } from '@/utils/utils'
import { Yup, yup } from '@/utils/validation'

import type { UserCreate, UserProps, UserUpdate } from '../types'

// Create or edit a user. The license and hire fields only apply to drivers: the server
// rejects them on other roles and requires a license number for drivers, so the form
// shows that section only when the role is Driver and sends nulls otherwise.

// Types

interface FormValues {
  first_name: string
  last_name: string
  email: string
  phone: string
  role: UserRole
  enabled: boolean
  license_number: string
  license_expires_on: Dayjs | null
  hire_date: Dayjs | null
}

interface CreateUserDialogProps {
  readonly action: 'create' | 'edit'
  readonly currentRecord?: MRT_Row<UserProps>
  readonly open: boolean
  readonly onClose: () => void
  readonly onSuccess: () => Promise<void>
}

// Constants

const ROLE_OPTIONS = Object.values(UserRoles)

const ROLE_HELPERS: Record<UserRole, string> = {
  ADMIN: 'Full access, including user management',
  DISPATCHER: 'Schedules deliveries, manages customers and billing',
  DRIVER: 'Can be assigned deliveries and record them',
}

// Validation

const validDate = (value: Dayjs | null | undefined) => !value || value.isValid()

const validationSchema = Yup.object({
  first_name: yup.firstName,
  last_name: yup.lastName,
  email: yup.requiredEmail,
  phone: yup.phone,
  role: Yup.string().oneOf(ROLE_OPTIONS).required('Role is required'),
  enabled: Yup.boolean(),
  license_number: Yup.string()
    .trim()
    .max(64, 'License number is too long')
    .when('role', {
      is: UserRoles.DRIVER,
      then: (schema) => schema.required('Drivers need a license number'),
    }),
  license_expires_on: Yup.mixed<Dayjs>()
    .nullable()
    .test('valid-date', 'Enter a valid date', validDate),
  hire_date: Yup.mixed<Dayjs>()
    .nullable()
    .test('valid-date', 'Enter a valid date', validDate)
    .test(
      'not-future',
      'Hire date cannot be in the future',
      (value) => !value || !value.isValid() || !value.isAfter(dayjs(), 'day')
    ),
})

// Helpers

function getInitialValues(record?: UserProps): FormValues {
  if (!record) {
    return {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      role: UserRoles.DISPATCHER,
      enabled: true,
      license_number: '',
      license_expires_on: null,
      hire_date: null,
    }
  }
  return {
    first_name: record.first_name,
    last_name: record.last_name,
    email: record.email,
    phone: record.phone ?? '',
    role: record.role,
    enabled: record.enabled,
    license_number: record.license_number ?? '',
    license_expires_on: record.license_expires_on ? dayjs(record.license_expires_on) : null,
    hire_date: record.hire_date ? dayjs(record.hire_date) : null,
  }
}

const orNull = (value: string): string | null => (value.trim() === '' ? null : value.trim())
const toIsoDate = (value: Dayjs | null): string | null =>
  value && value.isValid() ? value.format('YYYY-MM-DD') : null

function buildUpdatePayload(values: FormValues): UserUpdate {
  const driver = values.role === UserRoles.DRIVER
  return {
    first_name: values.first_name.trim(),
    last_name: values.last_name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: orNull(values.phone),
    role: values.role,
    enabled: values.enabled,
    license_number: driver ? orNull(values.license_number) : null,
    license_expires_on: driver ? toIsoDate(values.license_expires_on) : null,
    hire_date: driver ? toIsoDate(values.hire_date) : null,
  }
}

function buildCreatePayload(values: FormValues): UserCreate {
  const update = buildUpdatePayload(values)
  return {
    first_name: update.first_name!,
    last_name: update.last_name!,
    email: update.email!,
    phone: update.phone,
    role: update.role!,
    enabled: update.enabled!,
    license_number: update.license_number,
    license_expires_on: update.license_expires_on,
    hire_date: update.hire_date,
  }
}

// Component

export default function CreateUserDialog({
  action,
  currentRecord,
  open,
  onClose,
  onSuccess,
}: CreateUserDialogProps) {
  const { fullScreen, autoFullScreen, manualFullScreen, toggleFullScreen, enqueueSnackbar } =
    useDialogSetup()

  const { mutateAsync: createUser, isPending: isCreating } = useCreateRow<UserProps, UserCreate>({
    path: API_ENDPOINTS.users.one,
    object: OBJECT_LABELS.USER,
    snackbar: enqueueSnackbar,
    onSuccess,
  })

  const { mutateAsync: editUser, isPending: isEditing } = useEditRow<UserProps, UserUpdate>({
    path: API_ENDPOINTS.users.one,
    object: OBJECT_LABELS.USER,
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
          await editUser({ pid: currentRecord.original.pid, payload: buildUpdatePayload(values) })
        } else {
          await createUser(buildCreatePayload(values))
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

  const isDriver = formik.values.role === UserRoles.DRIVER
  const wasDriver = currentRecord?.original.role === UserRoles.DRIVER
  const hadDriverData =
    wasDriver &&
    Boolean(
      currentRecord?.original.license_number ||
      currentRecord?.original.license_expires_on ||
      currentRecord?.original.hire_date
    )

  const textField = (
    name: Exclude<keyof FormValues, 'role' | 'enabled' | 'license_expires_on' | 'hire_date'>,
    label: string,
    options: {
      required?: boolean
      helper?: string
      autoFocus?: boolean
      type?: 'text' | 'email' | 'tel'
    } = {}
  ) => (
    <TextField
      id={`user-${name}`}
      name={name}
      label={label}
      type={options.type}
      fullWidth
      variant='outlined'
      required={options.required}
      autoFocus={options.autoFocus}
      value={formik.values[name]}
      onChange={formik.handleChange}
      onBlur={formik.handleBlur}
      error={Boolean(formik.touched[name] && formik.errors[name])}
      helperText={getFieldHelperText(
        Boolean(formik.touched[name]),
        formik.errors[name],
        options.helper
      )}
      autoComplete='off'
      slotProps={{ htmlInput: { 'aria-label': label } }}
    />
  )

  const datePicker = (
    name: 'license_expires_on' | 'hire_date',
    label: string,
    options: { helper?: string; disableFuture?: boolean } = {}
  ) => (
    <DatePicker
      label={label}
      format={DATE_DISPLAY_FORMAT}
      value={formik.values[name]}
      disableFuture={options.disableFuture}
      onChange={(value) => void formik.setFieldValue(name, value, true)}
      slotProps={{
        textField: {
          id: `user-${name}`,
          fullWidth: true,
          onBlur: () => void formik.setFieldTouched(name, true),
          error: Boolean(formik.touched[name] && formik.errors[name]),
          helperText: getFieldHelperText(
            Boolean(formik.touched[name]),
            formik.errors[name] as string | undefined,
            options.helper
          ),
        },
        field: { clearable: true },
      }}
    />
  )

  const title = isEdit
    ? `Edit ${personFullName(currentRecord?.original) ?? OBJECT_LABELS.USER}`
    : `Create ${OBJECT_LABELS.USER}`

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth='md'
      fullScreen={fullScreen}
      disableRestoreFocus
      data-testid='users-create-dialog'
    >
      <DialogTitleWithExpand
        autoFullScreen={autoFullScreen}
        manualFullScreen={manualFullScreen}
        onToggleFullScreen={toggleFullScreen}
      >
        {title}
      </DialogTitleWithExpand>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            {textField('first_name', 'First Name', { required: true, autoFocus: true })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            {textField('last_name', 'Last Name', { required: true })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            {textField('email', 'Email', {
              required: true,
              type: 'email',
              helper: 'Used to log in',
            })}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>{textField('phone', 'Phone', { type: 'tel' })}</Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl
              fullWidth
              required
              error={Boolean(formik.touched.role && formik.errors.role)}
            >
              <InputLabel id='user-role-label'>Role</InputLabel>
              <Select
                labelId='user-role-label'
                id='user-role'
                name='role'
                label='Role'
                value={formik.values.role}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                {ROLE_OPTIONS.map((role) => (
                  <MenuItem key={role} value={role}>
                    {USER_ROLE_LABELS[role]}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>
                {getFieldHelperText(
                  Boolean(formik.touched.role),
                  formik.errors.role,
                  ROLE_HELPERS[formik.values.role]
                )}
              </FormHelperText>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'center' }}>
            <FormControlLabel
              control={
                <Switch
                  id='user-enabled'
                  checked={formik.values.enabled}
                  onChange={(e) => void formik.setFieldValue('enabled', e.target.checked)}
                />
              }
              label='Enabled (may log in)'
            />
          </Grid>

          {isDriver ? (
            <>
              <Grid size={12}>
                <Divider>
                  <Typography variant='overline' color='text.secondary'>
                    Driver Details
                  </Typography>
                </Divider>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                {textField('license_number', 'License Number', { required: true })}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                {datePicker('license_expires_on', 'License Expires', {
                  helper: 'Flagged in the user list when due',
                })}
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                {datePicker('hire_date', 'Hire Date', { disableFuture: true })}
              </Grid>
            </>
          ) : hadDriverData ? (
            <Grid size={12}>
              <Typography variant='body2' color='warning.main'>
                Changing the role from Driver clears the license and hire details on save.
              </Typography>
            </Grid>
          ) : null}
        </Grid>
      </DialogContent>
      <DialogActions>
        <CancelButton onClick={handleClose} disabled={isSaving} />
        <SaveButton onClick={() => void submitFormWithValidation(formik)} disabled={isSaving} />
      </DialogActions>
    </Dialog>
  )
}
