import { createContext, Dispatch, ReactNode, SetStateAction, useContext, useMemo, useState } from 'react'
import { Address } from 'viem'

export interface FormattedIntegralPosition {
  id: number | string
  fees?: {
    feesUSD?: number[]
    feesRaw?: any[]
  }
  pool?: {
    address: Address
    chainId: number
  }
  [key: string]: any
}

interface IntegralPositionsContextType {
  positions: FormattedIntegralPosition[]
  setPositions: Dispatch<SetStateAction<FormattedIntegralPosition[]>>
}

const IntegralPositionsContext = createContext<IntegralPositionsContextType>({
  positions: [],
  setPositions: () => {},
})

export function IntegralPositionsProvider({ children }: { children: ReactNode }) {
  const [positions, setPositions] = useState<FormattedIntegralPosition[]>([])

  const value = useMemo(() => ({ positions, setPositions }), [positions])

  return <IntegralPositionsContext.Provider value={value}>{children}</IntegralPositionsContext.Provider>
}

export const useIntegralPositions = () => useContext(IntegralPositionsContext)
