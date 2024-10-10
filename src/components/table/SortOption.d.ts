export interface SortOption {
  value: string
  label: string
  isDesc?: boolean
  disabled?: boolean
  width?: string // e.g., '100px', '10%', 'auto'
  justify?: string // e.g., 'flex-start', 'center', 'flex-end'
  minWidth?: string // e.g., '50px', '100px'
  hiddenMobile?: boolean
}
