import { readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { useEffect, useState } from 'react'
import { formatEther } from 'viem'
import { bsc } from 'viem/chains'
import { useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { V1_MULTI_CHAIN_START_TIME } from '@/config/chains'
import { DoubleRewarders } from '@/constant'
import { extraRewarderAbi, minterAbi, voterAbi } from '@/constant/abi'
import useWallet from '@/hooks/useWallet'
import { callMulti } from '@/lib/contractActions'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import { useProtocolToken } from '@/state/assets'

export const useExtraRewardsInfo = () => {
  const [extraRewardsInfo, setExtraRewardsInfo] = useState([])
  const { account } = useWallet()
  const chainId = useChainId()

  useEffect(() => {
    const fetchInfo = async rewarders => {
      const stops = await callMulti(
        rewarders.map(pool => ({
          address: pool.doubleRewarderAddress,
          abi: extraRewarderAbi,
          functionName: 'stop',
          chainId,
        })),
      )
      const activeRewarders = []
      rewarders.forEach((ele, idx) => {
        if (!stops[idx]) {
          activeRewarders.push(ele)
        }
      })
      const rewardRates = await callMulti(
        activeRewarders.map(pool => ({
          address: pool.doubleRewarderAddress,
          abi: extraRewarderAbi,
          functionName: 'rewardPerSecond',
          chainId,
        })),
      )
      let pendingRewards = []
      if (account) {
        pendingRewards = await callMulti(
          activeRewarders.map(pool => ({
            address: pool.doubleRewarderAddress,
            abi: extraRewarderAbi,
            functionName: 'pendingReward',
            args: [account],
            chainId,
          })),
        )
      }
      const final = activeRewarders.map((item, index) => ({
        ...item,
        rewardRate: +formatEther(rewardRates[index] ?? 0),
        pendingReward: account ? +formatEther(pendingRewards[index] ?? 0) : 0,
      }))
      setExtraRewardsInfo(final)
    }
    if (DoubleRewarders[chainId].length > 0 && chainId === bsc.id) {
      fetchInfo(DoubleRewarders[chainId])
    }
  }, [account, chainId])

  return extraRewardsInfo
}

const PRECISION = 1000
// export const epoch0 = 1696464000 // Your epoch start timestamp
export const epochDuration = 604800 // 7 days in seconds

export const useEpochTimer = () => {
  const chainId = useChainId()
  const epoch0 = V1_MULTI_CHAIN_START_TIME[chainId]
  const [days, setDays] = useState(0)
  const [hours, setHours] = useState(0)
  const [mins, setMins] = useState(0)
  const [epoch, setEpoch] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      const currentTime = Math.floor(Date.now() / 1000)
      const currentEpoch = Math.floor((currentTime - epoch0) / epochDuration)
      const nextEpochTime = epoch0 + (currentEpoch + 1) * epochDuration
      const timeLeft = nextEpochTime - currentTime

      const daysLeft = Math.floor(timeLeft / (24 * 60 * 60))
      const hoursLeft = Math.floor((timeLeft % (24 * 60 * 60)) / (60 * 60))
      const minsLeft = Math.floor((timeLeft % (60 * 60)) / 60)

      setDays(daysLeft)
      setHours(hoursLeft)
      setMins(minsLeft)
      setEpoch(currentEpoch)
    }, 1000)

    return () => clearInterval(timer)
  }, [epoch0])

  return { days, hours, mins, epoch }
}
export const useVoteEmissions = () => {
  const [voteEmissions, setVoteEmissions] = useState(null)
  const [lpEmission, setLpEmission] = useState(new BigNumber(0))
  const chainId = useChainId()
  const { data: protocolToken } = useProtocolToken()

  useEffect(() => {
    const fetchEmissions = async () => {
      try {
        const contracts = [
          {
            address: CONTRACTS.voter[chainId],
            abi: voterAbi,
            functionName: 'totalWeight',
          },
          {
            address: CONTRACTS.minter[chainId],
            abi: minterAbi,
            functionName: 'weekly_emission',
          },
          {
            address: CONTRACTS.minter[chainId],
            abi: minterAbi,
            functionName: 'teamRate',
          },
          {
            address: CONTRACTS.minter[chainId],
            abi: minterAbi,
            functionName: 'REBASEMAX',
          },
        ]

        const results = await readContracts(wagmiConfig, {
          contracts,
        })

        const hasError = results.some(result => result.status === 'failure')
        if (hasError) return

        const [totalWeightResult, weeklyEmissionResult, teamRateResult, rebaseMaxResult] = results

        const totalWeight = totalWeightResult.result
        const weeklyEmission = weeklyEmissionResult.result
        const teamRate = teamRateResult.result
        const rebaseMax = rebaseMaxResult.result

        if (!totalWeight || !weeklyEmission || !teamRate || !rebaseMax) return

        const lpWeight = new BigNumber(PRECISION - Number(teamRate) - Number(rebaseMax)).div(PRECISION)
        const lpEmissionRes = fromWei(weeklyEmission.toString()).times(lpWeight)

        setLpEmission(lpEmissionRes)
        setVoteEmissions(
          new BigNumber(totalWeight.toString()).gt(0)
            ? lpEmissionRes.times(protocolToken?.price || 0).div(100)
            : new BigNumber(0),
        )
      } catch (error) {
        console.error('Error in fetchEmissions:', error)
      }
    }

    if (chainId && protocolToken) {
      fetchEmissions()
    }
  }, [chainId, protocolToken])

  return { voteEmissions, lpEmission }
}

export const getCurrentEpochStartTime = chainId => {
  const epoch0 = V1_MULTI_CHAIN_START_TIME[chainId]
  const curTime = Math.floor(Date.now() / 1000)
  const currentEpoch = Math.floor((curTime - epoch0) / epochDuration)
  return epoch0 + currentEpoch * epochDuration
}
