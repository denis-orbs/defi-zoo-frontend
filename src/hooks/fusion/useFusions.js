import { computePoolAddress as computeIntegralPoolAddress } from '@cryptoalgebra/custom-pools-sdk'
import { useMemo } from 'react'
import { zeroAddress } from 'viem'
import { useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { useFusionPairs } from '@/context/fusionsContext'
import { computePoolAddress, Pool } from '@/lib/fusion-sdk'

import { useToken } from './Tokens'

export const PoolState = {
  LOADING: 'LOADING',
  NOT_EXISTS: 'NOT_EXISTS',
  EXISTS: 'EXISTS',
  INVALID: 'INVALID',
}

export function useFusions(poolKeys) {
  const chainId = useChainId()
  const fusionPairs = useFusionPairs()
  const isAlgebraIntegral = isFeatureEnabled(chainId, FeatureFlag.AlgebraIntegral)
  const transformed = useMemo(
    () =>
      poolKeys.map(([currencyA, currencyB]) => {
        if (!currencyA || !currencyB) return null

        const tokenA = currencyA?.wrapped
        const tokenB = currencyB?.wrapped
        if (!tokenA || !tokenB || tokenA.equals(tokenB)) return null
        const [token0, token1] = tokenA.sortsBefore(tokenB) ? [tokenA, tokenB] : [tokenB, tokenA]
        return [token0, token1]
      }),
    [poolKeys],
  )

  const poolAddresses = useMemo(
    () =>
      transformed.map(value => {
        if (!value) return undefined
        const initHash = CONTRACTS.poolInitCodeHash?.[chainId]
        const canCompute =
          initHash && initHash !== zeroAddress && typeof initHash === 'string' && initHash.length === 66
        if (!canCompute) return undefined
        try {
          return isAlgebraIntegral
            ? computeIntegralPoolAddress({
                tokenA: value[0],
                tokenB: value[1],
              })
            : computePoolAddress({
                tokenA: value[0],
                tokenB: value[1],
              })
        } catch {
          return undefined
        }
      }),
    [transformed, chainId, isAlgebraIntegral],
  )

  return useMemo(
    () =>
      poolAddresses.map((poolAddress, index) => {
        const [token0, token1] = transformed[index] ?? []
        if (!token0 || !token1) return [PoolState.INVALID, null]

        let found = null
        if (poolAddress) {
          found = fusionPairs && fusionPairs.find(ele => ele.address?.toLowerCase?.() === poolAddress.toLowerCase())
        }
        if (!found) {
          // Fallback: locate by token pair if address compute is unavailable
          found =
            fusionPairs &&
            fusionPairs.find(ele => {
              const a = ele.token0?.address?.toLowerCase?.()
              const b = ele.token1?.address?.toLowerCase?.()
              return a === token0.address.toLowerCase() && b === token1.address.toLowerCase()
            })
        }
        if (!found) return [PoolState.NOT_EXISTS, null]
        const { globalState, liquidity } = found
        if (!globalState || !liquidity) return [PoolState.NOT_EXISTS, null]
        if (!globalState.price || Number(globalState.price) === 0) return [PoolState.NOT_EXISTS, null]
        try {
          return [
            PoolState.EXISTS,
            new Pool(token0, token1, globalState.fee, globalState.price, liquidity, globalState.tick),
          ]
        } catch (error) {
          console.log('error', error)
          return [PoolState.NOT_EXISTS, null]
        }
      }),
    [poolAddresses, transformed, fusionPairs],
  )
}

export function useFusion(currencyA, currencyB) {
  const poolKeys = useMemo(() => [[currencyA, currencyB]], [currencyA, currencyB])

  return useFusions(poolKeys)[0]
}

export function useTokensSymbols(token0, token1) {
  const _token0 = useToken(token0)
  const _token1 = useToken(token1)

  return useMemo(() => [_token0, _token1], [_token0, _token1])
}
