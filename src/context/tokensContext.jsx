import React, { createContext, useContext, useMemo } from 'react'
import useSWR from 'swr'
import { bsc, opBNB } from 'viem/chains'
import { useChainId } from 'wagmi'

import { UNKNOWN_LOGO } from '@/constant'
import { useAssets } from '@/context/assetsContext'
import { fetchTopTokens } from '@/lib/api'

const initialState = {
  [bsc.id]: {
    data: [],
    isLoading: false,
  },
  [opBNB.id]: {
    data: [],
    isLoading: false,
  },
}

const TokensContext = createContext(initialState)

function TokensContextProvider({ children }) {
  const chainId = useChainId()
  const { data: bscTokens, isLoading: bscLoading } = useSWR(
    chainId === bsc.id ? ['bsc top tokens api', bsc.id] : null,
    { fetcher: fetchTopTokens },
    {
      refreshInterval: 60000,
    },
  )
  const { data: opTokens, isLoading: opLoading } = useSWR(
    chainId === opBNB.id ? ['op top tokens api', opBNB.id] : null,
    { fetcher: fetchTopTokens },
    {
      refreshInterval: 60000,
    },
  )

  const assets = useMemo(
    () => ({
      [bsc.id]: { data: bscTokens || [], isLoading: bscLoading },
      [opBNB.id]: { data: opTokens || [], isLoading: opLoading },
    }),
    [bscTokens, bscLoading, opTokens, opLoading],
  )

  return <TokensContext.Provider value={assets}>{children}</TokensContext.Provider>
}

const useTokens = () => {
  const chainId = useChainId()
  const tokens = useContext(TokensContext)
  const assets = useAssets()

  return useMemo(() => {
    const { data, isLoading } = tokens[chainId]
    if (!assets.length || !data) {
      return {
        pairs: [],
        isLoading,
      }
    }
    const result = data
      .sort((a, b) => b.volume - a.volume)
      .map(token => {
        const found = assets.find(ele => ele.address.toLowerCase() === token.address)
        return {
          ...token,
          symbol: token.symbol === 'WBNB' ? 'BNB' : token.symbol,
          name: found?.name || 'UNKNOWN',
          logoURI: found?.logoURI || UNKNOWN_LOGO,
        }
      })
    return {
      tokens: result,
      isLoading,
    }
  }, [tokens, assets, chainId])
}

export { TokensContextProvider, useTokens }
