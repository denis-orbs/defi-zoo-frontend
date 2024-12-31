import { useMemo } from 'react'
import useSWR from 'swr'
import { useChainId } from 'wagmi'

import { fetchDerivedPriceData, getTokenBestTvlProtocol } from './fetch'
import { normalizeDerivedChartData, normalizeDerivedPairDataByActiveToken } from './normalizers'

export const useFetchPairPrices = ({ token0Address, token1Address, timeWindow, currentSwapPrice }) => {
  const chainId = useChainId()
  const { data: protocol0 } = useSWR(
    Boolean(token0Address && chainId) && ['protocol', token0Address, chainId],
    async () => {
      if (!chainId) return undefined
      return getTokenBestTvlProtocol(token0Address, chainId)
    },
  )
  const { data: protocol1 } = useSWR(
    Boolean(token1Address && chainId) && ['protocol', token1Address, chainId],
    async () => {
      if (!chainId) return undefined
      return getTokenBestTvlProtocol(token1Address, chainId)
    },
  )

  const {
    data: normalizedDerivedPairData,
    error,
    isLoading,
  } = useSWR(
    Boolean(protocol0 && protocol1 && token0Address && chainId && token1Address) && [
      'derivedPrice',
      { token0Address, token1Address, chainId, protocol0, protocol1, timeWindow },
    ],
    async () => {
      if (!chainId) return undefined
      const data = await fetchDerivedPriceData(
        token0Address,
        token1Address,
        timeWindow,
        protocol0 ?? 'fusion',
        protocol1 ?? 'fusion',
        chainId,
      )
      return normalizeDerivedPairDataByActiveToken({
        activeToken: token0Address,
        pairData: normalizeDerivedChartData(data),
      })
    },
  )

  const hasSwapPrice = currentSwapPrice && currentSwapPrice[token0Address] > 0
  const normalizedDerivedPairDataWithCurrentSwapPrice = useMemo(
    () =>
      normalizedDerivedPairData && normalizedDerivedPairData?.length > 0 && hasSwapPrice
        ? [...normalizedDerivedPairData, { time: new Date(), value: currentSwapPrice[token0Address] }]
        : normalizedDerivedPairData,
    [currentSwapPrice, hasSwapPrice, normalizedDerivedPairData, token0Address],
  )

  return {
    data: normalizedDerivedPairDataWithCurrentSwapPrice,
    error,
    isLoading,
  }
}
