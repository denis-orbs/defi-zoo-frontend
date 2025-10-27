import BigNumber from 'bignumber.js'

import { PAIR_TYPES } from '@/constant'
import { Manager, Pool } from '@/state/pools/types'

export function selectClassicPoolForAssets({
  pools,
  firstAddress,
  secondAddress,
  pairType,
}: {
  pools: Pool[]
  firstAddress?: string
  secondAddress?: string
  pairType: string
}) {
  if (!pools?.length || !firstAddress || !secondAddress) return undefined

  const a = firstAddress.toLowerCase()
  const b = secondAddress.toLowerCase()
  const isStable = pairType === PAIR_TYPES.STABLE

  const candidates = pools.filter(p => {
    const t0 = p.token0.address.toLowerCase()
    const t1 = p.token1.address.toLowerCase()
    const tokensMatch = (t0 === a && t1 === b) || (t0 === b && t1 === a)
    const classicMatch = p.manager === Manager.CLASSIC
    const typeMatch = isStable ? p.type === 'Stable' : p.type === 'Volatile'
    return tokensMatch && classicMatch && typeMatch
  })

  if (!candidates.length) return undefined

  const tvlOf = (p: Pool) => {
    // Prefer pool.tvl if provided by API
    const rawTvl: any = (p as any).tvl
    if (typeof rawTvl === 'number') return rawTvl
    if (rawTvl?.toNumber) return rawTvl.toNumber()

    // Fallback: estimate from totalSupply * lpPrice
    const totalSupply = new BigNumber(p.totalSupply || 0)
    const lpPrice = new BigNumber(p.lpPrice || 0)
    return totalSupply.times(lpPrice).toNumber()
  }

  return candidates.sort((x, y) => tvlOf(y) - tvlOf(x))[0]
}
