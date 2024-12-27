import React, { createContext, useContext, useMemo } from 'react'
import useSWR from 'swr'
import { bsc, opBNB } from 'viem/chains'

import { UNKNOWN_LOGO } from '@/constant'
import { useAssets } from '@/context/assetsContext'
import { fetchTopTokens } from '@/lib/api'
import { useChainSettings } from '@/state/settings/hooks'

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
  const { networkId } = useChainSettings()
  const { data: bscTokens, isLoading: bscLoading } = useSWR(
    networkId === bsc.id ? ['bsc top tokens api', bsc.id] : null,
    { fetcher: fetchTopTokens },
    {
      refreshInterval: 60000,
    },
  )
  const { data: opTokens, isLoading: opLoading } = useSWR(
    networkId === opBNB.id ? ['op top tokens api', opBNB.id] : null,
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
  const { networkId } = useChainSettings()
  const tokens = useContext(TokensContext)
  const assets = useAssets()

  return useMemo(() => {
    const { data, isLoading } = tokens[networkId]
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
  }, [tokens, assets, networkId])
}

export { TokensContextProvider, useTokens }
