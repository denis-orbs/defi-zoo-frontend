export interface SortOption {
  value: string
  label: string
  isDesc?: boolean
  disabled?: boolean
  width?: string // e.g., '100px', '10%', 'auto'
  mobileWidth?: string // Width to use on mobile devices
  justify?: string // e.g., 'flex-start', 'center', 'flex-end'
  minWidth?: string // e.g., '50px', '100px'
  hiddenMobile?: boolean // Hide on mobile (regardless of dropdown)
  mobileDropdown?: boolean // If true, hide this column on mobile and show it in the dropdown instead
}
