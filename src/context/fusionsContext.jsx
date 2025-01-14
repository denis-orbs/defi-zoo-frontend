import BigNumber from 'bignumber.js'
import React, { createContext, useContext, useMemo } from 'react'
import useSWR from 'swr'
import { useChainId } from 'wagmi'

import { poolAbi } from '@/constant/abi/fusion'
import { callMulti } from '@/lib/contractActions'

import { PairsContext } from './pairsContext'

const initialState = []

const fetchFusionInfo = async (fusionPairs, chainId) => {
  const liquidities = await callMulti(
    fusionPairs.map(pool => ({
      address: pool.address,
      abi: poolAbi,
      functionName: 'liquidity',
      args: [],
      chainId,
    })),
  )
  const globalStates = await callMulti(
    fusionPairs.map(pool => ({
      address: pool.address,
      abi: poolAbi,
      functionName: 'globalState',
      args: [],
      chainId,
    })),
  )
  return fusionPairs.map((ele, idx) => ({
    address: ele.address,
    liquidity: new BigNumber(liquidities[idx]).toString(10),
    globalState: {
      price: new BigNumber(globalStates[idx][0]).toString(10),
      tick: Number(globalStates[idx][1]),
      fee: Number(globalStates[idx][2]),
    },
  }))
}

const FusionsContext = createContext(initialState)

function FusionsContextProvider({ children }) {
  const chainId = useChainId()
  const pairs = useContext(PairsContext)
  const fusionPairs = useMemo(() => {
    const { data } = pairs[chainId]
    if (!data.length) return []
    return data.filter(ele => ele.isFusion)
  }, [pairs, chainId])
  const { data } = useSWR(
    fusionPairs.length > 0 ? ['fusion/pairs', chainId] : null,
    () => fetchFusionInfo(fusionPairs, chainId),
    {
      refreshInterval: 60000,
    },
  )

  return <FusionsContext.Provider value={data}>{children}</FusionsContext.Provider>
}

const useFusionPairs = () => {
  const fusionPairs = useContext(FusionsContext)
  return fusionPairs
}

export { FusionsContextProvider, useFusionPairs }
