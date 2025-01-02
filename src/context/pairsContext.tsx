import React, { createContext, useContext, useMemo } from 'react'
import useSWR from 'swr'
import { useChainId } from 'wagmi'

import { SUPPORTED_CHAIN_IDS } from '@/config/types'
import { PAIR_TYPES, UNKNOWN_LOGO } from '@/constant'
import { useAssets } from '@/context/assetsContext'
import { fetchBscPairs } from '@/lib/api'
import { formatAmount } from '@/lib/utils'
import { usePools } from '@/state/pools/hooks'

import { useVaults } from './vaultsContext'

// Create initial state dynamically from supported chains
const initialState = Object.fromEntries(
  SUPPORTED_CHAIN_IDS.map(chainId => [
    chainId,
    {
      data: [],
      isLoading: false,
    },
  ]),
)

const PairsContext = createContext(initialState)

function PairsContextProvider({ children }: { children: React.ReactNode }) {
  const chainId = useChainId()

  console.log(initialState)
  console.log(initialState)
  console.log(initialState)
  console.log(initialState)
  console.log(initialState)
  console.log(initialState)
  console.log(initialState)
  console.log(initialState)
  console.log(initialState)

  // You'll need to update this part to handle all supported chains
  // TODO: Make this dynamic
  const { data: pairs, isLoading } = useSWR(
    chainId ? `${chainId} pairs api` : null,
    () => {
      switch (chainId) {
        case SUPPORTED_CHAIN_IDS[0]: // BSC
          return fetchBscPairs()
        case SUPPORTED_CHAIN_IDS[1]: // Linea
          return fetchBscPairs() // Update this to proper Linea fetcher
        case SUPPORTED_CHAIN_IDS[2]: // Zircuit
          return fetchBscPairs() // Update this to proper Zircuit fetcher
        default:
          return []
      }
    },
    {
      refreshInterval: 60000,
    },
  )

  const pairsData = useMemo(
    () =>
      Object.fromEntries(
        SUPPORTED_CHAIN_IDS.map(id => [
          id,
          {
            data: chainId === id ? pairs || [] : [],
            isLoading: chainId === id ? isLoading : false,
          },
        ]),
      ),
    [pairs, isLoading, chainId],
  )

  return <PairsContext.Provider value={pairsData}>{children}</PairsContext.Provider>
}

const usePairs = () => {
  const chainId = useChainId()
  const pairs = useContext(PairsContext)
  const assets = useAssets()
  const pools = usePools()
  const vaults = useVaults()

  return useMemo(() => {
    const { data, isLoading } = pairs[chainId]
    if (!assets.length || !pools.length || !data) {
      return {
        pairs: [],
        isLoading,
      }
    }
    const result = data
      .map(ele => {
        const asset0 = assets.find(asset => asset.address.toLowerCase() === ele.token0)
        const asset1 = assets.find(asset => asset.address.toLowerCase() === ele.token1)
        const symbol0 = asset0?.symbol === 'WBNB' ? 'BNB' : asset0?.symbol || 'UNKNOWN'
        const symbol1 = asset1?.symbol === 'WBNB' ? 'BNB' : asset1?.symbol || 'UNKNOWN'
        return {
          ...ele,
          type: ele.isFusion ? PAIR_TYPES.LSD : ele.isStable ? PAIR_TYPES.STABLE : PAIR_TYPES.CLASSIC,
          symbol: `${symbol0}/${symbol1}`,
          token0: {
            address: ele.token0,
            symbol: symbol0,
            derived: ele.token0Derived,
            logoURI: asset0?.logoURI || UNKNOWN_LOGO,
          },
          token1: {
            address: ele.token1,
            symbol: symbol1,
            derived: ele.token1Derived,
            logoURI: asset1?.logoURI || UNKNOWN_LOGO,
          },
        }
      })
      .map(pair => {
        const subpools = [...pools, ...vaults]
          .filter(
            ele =>
              [ele.token0.address, ele.token1.address].includes(pair.token0.address) &&
              [ele.token0.address, ele.token1.address].includes(pair.token1.address) &&
              ele.type === pair.type,
          )
          .sort((a, b) => b.gauge.apr.minus(a.gauge.apr).toNumber())
        const highApr = subpools.length > 0 ? subpools[0].gauge.apr.toNumber() : 0
        const poolsWithApr = subpools.filter(ele => ele.gauge.apr.gt(1))
        const lowApr = poolsWithApr.length > 0 ? poolsWithApr[poolsWithApr.length - 1].gauge.apr.toNumber() : 0
        const apr =
          !subpools.length || !highApr
            ? '0%'
            : subpools.length === 1 || lowApr === highApr
              ? `${formatAmount(highApr)}%`
              : `${formatAmount(lowApr)} ~ ${formatAmount(highApr)}%`
        return {
          ...pair,
          apr,
          lowApr,
          highApr,
          subpools,
        }
      })
    return {
      pairs: result,
      isLoading,
    }
  }, [pairs, assets, pools, vaults, chainId])
}

export { PairsContext, PairsContextProvider, usePairs }
