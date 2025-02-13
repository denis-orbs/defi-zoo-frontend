import { useQuery } from '@tanstack/react-query'
import { Hash } from 'viem'

import { TRANSACTIONS_KEY } from '@/state/transactions/constants'
import { TransactionStore } from '@/state/transactions/types'
// Hook to get all transactions
export const useTransactions = () =>
  useQuery<TransactionStore>({
    queryKey: TRANSACTIONS_KEY,
    queryFn: () => ({ transactions: {}, groups: {} }),
    initialData: { transactions: {}, groups: {} },
    // Disable caching to ensure we always get fresh data
    staleTime: Infinity,
    // Ensure we're always getting real-time updates
    refetchInterval: 1000,
    // Keep the data around between component mounts
    gcTime: Infinity,
    refetchOnWindowFocus: false, // Prevent refetch on window focus
    refetchOnMount: false, // Prevent refetch on mount
    placeholderData: prev => prev,
  })

// Hook to get a specific transaction
export const useTransaction = (hash: Hash) => {
  const { data } = useTransactions()
  return data.transactions[hash]
}
