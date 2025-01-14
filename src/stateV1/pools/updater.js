import { readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { useCallback, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import useSWRImmutable from 'swr/immutable'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { PAIR_TYPES, UNKNOWN_LOGO } from '@/constant'
import { pairAPIAbi } from '@/constant/abi'
import { useAssets } from '@/context/assetsContext'
// import { useExtraRewardsInfo } from '@/hooks/useGeneral'
import usePrices from '@/hooks/usePrices'
import { fromWei } from '@/lib/utils'
import { usePools } from '@/state/pools'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { updatePools } from './actions'

const fetchUserFusions = async (account, pools, chainId) => {
  try {
    if (!pools?.length || !account || !chainId) {
      console.warn('Missing required params:', { pools: !!pools, account: !!account, chainId: !!chainId })
      return []
    }

    const contracts = pools.map(pool => ({
      address: CONTRACTS.pairAPI[chainId],
      abi: pairAPIAbi,
      functionName: 'getPair',
      args: [pool.address, account],
      chainId,
    }))

    const pairInfos = await readContracts(wagmiConfig, { contracts })

    const processedPairs = pairInfos
      .map((response, index) => {
        if (!response?.result) {
          console.warn(`No result for pool ${pools[index].address}`)
          return null
        }

        const pool = response.result
        const {
          pair_address,
          account_lp_balance,
          account_gauge_balance,
          account_gauge_earned,
          claimable0,
          claimable1,
          decimals: lpDecimals,
          token0_decimals,
          token1_decimals,
          emissions_token_decimals,
        } = pool

        return {
          address: pair_address,
          lpBalance: new BigNumber(fromWei(account_lp_balance, lpDecimals)),
          gaugeBalance: new BigNumber(fromWei(account_gauge_balance)),
          gaugeEarned: new BigNumber(fromWei(account_gauge_earned, emissions_token_decimals)),
          totalLp: new BigNumber(fromWei(account_lp_balance, lpDecimals)).plus(
            new BigNumber(fromWei(account_gauge_balance)),
          ),
          token0claimable: new BigNumber(fromWei(claimable0, token0_decimals)),
          token1claimable: new BigNumber(fromWei(claimable1, token1_decimals)),
        }
      })
      .filter(Boolean)

    console.log('Processed pairs:', {
      total: processedPairs.length,
      firstPair: processedPairs[0],
    })

    return processedPairs
  } catch (err) {
    console.error('Error fetching user fusions:', err)
    return []
  }
}

function Updater() {
  const dispatch = useDispatch()
  const { address: account } = useAccount()
  const assets = useAssets()
  const prices = usePrices()
  // const extraRewardsInfo = useExtraRewardsInfo()
  const chainId = useChainId()
  const { data: pools } = usePools()

  const { data: userInfos } = useSWRImmutable(
    account && pools?.length > 0 ? ['pools user api', account, pools.length, chainId] : null,
    () => fetchUserFusions(account, pools, chainId),
    {
      onError: err => console.error('SWR Error:', err),
      onSuccess: data =>
        console.log('SWR Success:', {
          dataLength: data?.length,
          firstItem: data?.[0],
        }),
    },
  )

  console.log('userInfos', userInfos)

  const fetchInfo = useCallback(() => {
    if (!pools) return

    const totalWeight = pools.reduce((sum, current) => sum + (current.gauge?.weight || 0), 0)

    const userInfo = pools
      .map(fusion => {
        const { lpPrice, gauge } = fusion
        let kind
        if (['Narrow', 'Wide', 'Correlated', 'CL_Stable', 'ICHI', 'DefiEdge'].includes(fusion.type)) {
          kind = PAIR_TYPES.LSD
        } else {
          kind = fusion.type === 'Stable' ? PAIR_TYPES.STABLE : PAIR_TYPES.CLASSIC
        }

        const asset0 = assets.find(ele => ele.address.toLowerCase() === fusion.token0.address.toLowerCase())
        const asset1 = assets.find(ele => ele.address.toLowerCase() === fusion.token1.address.toLowerCase())

        const token0 = {
          address: asset0?.address || fusion.token0.address,
          symbol: asset0?.symbol || 'UNKNOWN',
          decimals: asset0?.decimals || 18,
          logoURI: asset0?.logoURI || UNKNOWN_LOGO,
          price: asset0?.price || 0,
        }
        const token1 = {
          address: asset1?.address || fusion.token1.address,
          symbol: asset1?.symbol || 'UNKNOWN',
          decimals: asset1?.decimals || 18,
          logoURI: asset1?.logoURI || UNKNOWN_LOGO,
          price: asset1?.price || 0,
        }

        const token0Reserve = new BigNumber(fusion.token0.reserve)
        const token1Reserve = new BigNumber(fusion.token1.reserve)

        let totalTvl = new BigNumber(0)
        if (token0.price > 0 && token1.price > 0) {
          totalTvl = token0Reserve.times(token0.price).plus(token1Reserve.times(token1.price))
        } else if (token0.price > 0) {
          totalTvl = token0Reserve.times(token0.price).times(2)
        } else if (token1.price > 0) {
          totalTvl = token1Reserve.times(token1.price).times(2)
        }

        const lpPriceBN = new BigNumber(lpPrice || 0)
        const gaugeTvl = lpPriceBN.times(new BigNumber(gauge.totalSupply || 0))
        const weightPercent = totalWeight > 0 ? (gauge.weight / totalWeight) * 100 : 0

        const found = (userInfos ?? []).find(item => item?.address?.toLowerCase() === fusion?.address?.toLowerCase())

        let user = {
          lpBalance: new BigNumber(0),
          gaugeBalance: new BigNumber(0),
          gaugeEarned: new BigNumber(0),
          totalLp: new BigNumber(0),
          token0claimable: new BigNumber(0),
          token1claimable: new BigNumber(0),
          staked0: new BigNumber(0),
          staked1: new BigNumber(0),
          stakedUsd: new BigNumber(0),
          earnedUsd: new BigNumber(0),
          total0: new BigNumber(0),
          total1: new BigNumber(0),
          totalUsd: new BigNumber(0),
        }

        if (found) {
          const totalLp = found.totalLp || new BigNumber(0)
          user = {
            ...found,
            staked0: fusion.totalSupply
              ? found.gaugeBalance.times(token0Reserve).div(fusion.totalSupply)
              : new BigNumber(0),
            staked1: fusion.totalSupply
              ? found.gaugeBalance.times(token1Reserve).div(fusion.totalSupply)
              : new BigNumber(0),
            stakedUsd: found.gaugeBalance.times(lpPriceBN),
            earnedUsd: found.gaugeEarned.times(new BigNumber(prices.THE || 0)),
            total0: fusion.totalSupply ? totalLp.times(token0Reserve).div(fusion.totalSupply) : new BigNumber(0),
            total1: fusion.totalSupply ? totalLp.times(token1Reserve).div(fusion.totalSupply) : new BigNumber(0),
            totalUsd: totalLp.times(lpPriceBN),
          }
        }

        return {
          ...fusion,
          type: kind,
          tvl: totalTvl.toNumber(),
          token0: {
            ...token0,
            reserve: token0Reserve.toNumber(),
          },
          token1: {
            ...token1,
            reserve: token1Reserve.toNumber(),
          },
          gauge: {
            ...gauge,
            tvl: gaugeTvl.toNumber(),
            weightPercent,
            pooled0: fusion.totalSupply
              ? token0Reserve
                  .times(new BigNumber(gauge.totalSupply || 0))
                  .div(fusion.totalSupply)
                  .toNumber()
              : 0,
            pooled1: fusion.totalSupply
              ? token1Reserve
                  .times(new BigNumber(gauge.totalSupply || 0))
                  .div(fusion.totalSupply)
                  .toNumber()
              : 0,
          },
          account: {
            lpBalance: user.lpBalance.toNumber(),
            gaugeBalance: user.gaugeBalance.toNumber(),
            gaugeEarned: user.gaugeEarned.toNumber(),
            totalLp: user.totalLp.toNumber(),
            token0claimable: user.token0claimable.toNumber(),
            token1claimable: user.token1claimable.toNumber(),
            staked0: user.staked0.toNumber(),
            staked1: user.staked1.toNumber(),
            stakedUsd: user.stakedUsd.toNumber(),
            earnedUsd: user.earnedUsd.toNumber(),
            total0: user.total0.toNumber(),
            total1: user.total1.toNumber(),
            totalUsd: user.totalUsd.toNumber(),
          },
        }
      })
      .sort((a, b) => b.gauge.tvl - a.gauge.tvl)

    dispatch(
      updatePools({
        pools: userInfo,
        chainId,
      }),
    )
  }, [dispatch, pools, assets, userInfos, prices, chainId])

  useEffect(() => {
    fetchInfo()
  }, [fetchInfo])

  useEffect(() => {
    console.log('Current state:', {
      hasAccount: !!account,
      poolsLength: pools?.length,
      chainId,
      userInfosLength: userInfos?.length,
    })
  }, [account, pools, chainId, userInfos])

  return null
}

export default Updater
