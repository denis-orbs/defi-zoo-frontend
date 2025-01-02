import React, { createContext, useContext, useMemo } from 'react'
import useSWR from 'swr'
import { bsc, linea } from 'viem/chains'
import { useChainId } from 'wagmi'

import { SUPPORTED_CHAIN_IDS } from '@/config/types'
import { UNKNOWN_LOGO } from '@/constant'
import { useAssets } from '@/context/assetsContext'
import { fetchTopTokens } from '@/lib/api'

const initialState = Object.fromEntries(
  SUPPORTED_CHAIN_IDS.map(chainId => [
    chainId,
    {
      data: [],
      isLoading: false,
    },
  ]),
)

const TokensContext = createContext(initialState)

function TokensContextProvider({ children }) {
  // const chainId = useChainId()
  const { data: bscTokens, isLoading: bscLoading } = useSWR(
    ['bsc top tokens', bsc.id],
    { fetcher: fetchTopTokens },
    {
      refreshInterval: 60000,
    },
  )
  console.log(bscTokens)
  console.log(bscTokens)

  // const { data: opTokens, isLoading: opLoading } = useSWR(
  //   chainId === opBNB.id ? ['op top tokens api', opBNB.id] : null,
  //   { fetcher: fetchTopTokens },
  //   {
  //     refreshInterval: 60000,
  //   },
  // )

  const assets = useMemo(
    () => ({
      [bsc.id]: { data: bscTokens || [], isLoading: bscLoading },
      [linea.id]: { data: bscTokens || [], isLoading: bscLoading },
    }),
    [bscTokens, bscLoading],
  )

  console.log('assets')
  console.log('assets')
  console.log('assets')
  console.log('assets')
  console.log('assets')
  console.log('assets')

  console.log(assets)
  console.log(assets)
  console.log(assets)
  console.log(assets)
  console.log(assets)
  console.log(assets)
  console.log(assets)
  console.log(assets)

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

    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log('tokens')
    console.log(result)
    console.log(result)
    console.log(result)
    console.log(result)
    console.log(result)

    return {
      tokens: result,
      isLoading,
    }
  }, [tokens, assets, chainId])
}

export { TokensContextProvider, useTokens }
