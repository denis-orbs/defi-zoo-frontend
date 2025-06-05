import { useQuery } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { useAccount } from 'wagmi'

import { ZERO_VALUE } from '@/lib/utils'
import { useTokenByAddress } from '@/state/assets'
import { fetchTokenClaimBalance } from '@/state/claim/queries'

export function useTokenClaimBalance() {
  const { chainId, address: account } = useAccount()
  const tokenClaimAddress = '0x078D782b760474a361dDA0AF3839290b0EF57AD6'
  const { data: asset } = useTokenByAddress({ address: tokenClaimAddress })
  const { data, ...rest } = useQuery<BigNumber, Error>({
    queryKey: ['tokenClaimBalance', chainId, account],
    queryFn: () => fetchTokenClaimBalance({ chainId, account, asset }),
    enabled: !!chainId && !!account,
    staleTime: 60 * 1000,
    placeholderData: old => old,
  })

  return { data: data ?? ZERO_VALUE, ...rest }
}
