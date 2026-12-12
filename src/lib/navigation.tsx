import DashboardIcon from '@mui/icons-material/Dashboard'
import TableChartIcon from '@mui/icons-material/TableChart'
import type { Navigation } from '@toolpad/core/AppProvider'

export const navigation: Navigation = [
  { kind: 'header', title: 'Main' },
  { segment: '', title: 'Dashboard', icon: <DashboardIcon /> },
  { segment: 'data', title: 'Data', icon: <TableChartIcon /> },
]
