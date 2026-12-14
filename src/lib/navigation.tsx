import DashboardIcon from '@mui/icons-material/Dashboard'
import DepartureBoardIcon from '@mui/icons-material/DepartureBoard'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'
import PaymentsIcon from '@mui/icons-material/Payments'
import PeopleIcon from '@mui/icons-material/People'
import PropaneTankIcon from '@mui/icons-material/PropaneTank'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import type { Navigation } from '@toolpad/core/AppProvider'

// Toolpad sidebar. Segments are route paths under src/routes/_dashboard; PageContainer
// also uses the titles for breadcrumbs.

export const navigation: Navigation = [
  { kind: 'header', title: 'Main' },
  { segment: '', title: 'Dashboard', icon: <DashboardIcon /> },
  { kind: 'header', title: 'Accounts' },
  { segment: 'customers', title: 'Customers', icon: <PeopleIcon /> },
  { segment: 'tanks', title: 'Tanks', icon: <PropaneTankIcon /> },
  { kind: 'header', title: 'Operations' },
  { segment: 'delivery-orders', title: 'Delivery Orders', icon: <DepartureBoardIcon /> },
  { segment: 'trucks', title: 'Trucks', icon: <LocalShippingIcon /> },
  { kind: 'header', title: 'Billing' },
  { segment: 'invoices', title: 'Invoices', icon: <ReceiptLongIcon /> },
  { segment: 'payments', title: 'Payments', icon: <PaymentsIcon /> },
  { kind: 'header', title: 'Admin' },
  { segment: 'users', title: 'Users', icon: <ManageAccountsIcon /> },
]
