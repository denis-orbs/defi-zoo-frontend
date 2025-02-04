'use client'

import { useQuery } from '@tanstack/react-query'
import { gql } from 'graphql-request'
import { useTranslations } from 'next-intl'
import { useMemo } from 'react'
import { useChainId } from 'wagmi'

import Skeleton from '@/components/skeleton'
import { fetchRevenue } from '@/lib/api'
import { fusionClient, v1Client } from '@/lib/graphql'
import { formatAmount } from '@/lib/utils'

import { StatsStars } from './StatsStars'
// import { Features } from './Features'
import HomeImage from '../Common/HomeImage'

const FUSION_STATS = gql`
  query globalData {
    factories {
      totalValueLockedUSD
      totalVolumeUSD
      txCount
    }
  }
`

const V1_STATS = gql`
  query globalData {
    factories {
      totalLiquidityUSD
      totalVolumeUSD
      txCount
    }
  }
`

const fetchStats = async chainId => {
  const [fusionData, v1Data] = await Promise.all([
    fusionClient[chainId].request(FUSION_STATS),
    v1Client[chainId].request(V1_STATS),
  ])
  let revenueData = 0
  try {
    const res = await fetchRevenue()
    revenueData = res.total_revenue
  } catch (error) {
    console.log('revenue fetch error :>> ', error)
  }
  return {
    tvl: Number(fusionData.factories[0].totalValueLockedUSD) + Number(v1Data.factories[0].totalLiquidityUSD),
    totalVolume: Number(fusionData.factories[0].totalVolumeUSD) + Number(v1Data.factories[0].totalVolumeUSD),
    txCount: Number(fusionData.factories[0].txCount) + Number(v1Data.factories[0].txCount),
    revenueData,
  }
}

function Stats() {
  const chainId = useChainId()
  const { data: chartData } = useQuery({
    queryKey: ['protocol total stats', chainId],
    queryFn: () => fetchStats(chainId),
  })
  const t = useTranslations()

  const statsData = useMemo(
    () => [
      {
        value: chartData ? `$${formatAmount(chartData.totalVolume, true)}` : null,
        description: 'Total Volume',
        svg: '/images/home/stats/stat1.svg',
      },
      {
        value: chartData ? `$${formatAmount(chartData.tvl, true)}` : null,
        description: 'Total Value Locked',
        svg: '/images/home/stats/dollar.svg',
      },
      {
        value: chartData ? `${formatAmount(chartData.txCount, true)}` : null,
        description: 'Total Swaps Made',
        svg: '/images/home/stats/repeat.svg',
      },
      // {
      //   value: chartData ? `$${formatAmount(chartData.revenueData, true)}` : null,
      //   description: 'Total Revenue',
      //   svg: '/images/home/stats/dollar.svg',
      // },
    ],
    [chartData],
  )
  return (
    <>
      <div className='relative z-40 mx-auto mt-28 max-w-[1152px] px-10 xl:px-0'>
        <StatsStars className='absolute inset-0 left-0 top-0 h-[179px] w-full max-w-full -translate-x-[46%] md:-top-4 md:h-[279px] md:-translate-x-1/2 lg:left-1/2' />

        <div className='flex items-center justify-center'>
          <div className='flex flex-col justify-center space-y-10 pb-20 pt-12 sm:flex-row sm:items-center sm:justify-between sm:space-x-[20px] sm:space-y-0 sm:py-8 md:space-x-[136px]'>
            {statsData.map((item, idx) => (
              <div key={idx} className='flex items-start space-x-5'>
                <div className='relative flex h-12 w-12 flex-col items-center justify-center rounded-xl border border-white border-opacity-10 bg-white bg-opacity-[0.04] p-1.5 lg:h-14 lg:w-14 lg:p-2'>
                  <div className='shadow-box flex h-9 w-9 flex-col items-center justify-center rounded-lg bg-primary-500 lg:h-10 lg:w-10'>
                    <HomeImage className='w-fit' alt='icon' src={item.svg} />
                  </div>
                  <HomeImage
                    alt='layer blur'
                    src='/images/footer/orange-glow.png'
                    className='absolute bottom-0 w-full blur-[8px]'
                  />
                </div>
                <div className='flex flex-col gap-3'>
                  <p className='text-base leading-4 tracking-[-0.64px] text-white/40'>{t(item.description)}</p>
                  {item.value ? (
                    <p className=' text-xl font-semibold leading-[14px] tracking-[-0.8px] lg:text-4xl lg:leading-[25px] lg:tracking-[1.44px]'>
                      {item.value}
                    </p>
                  ) : (
                    <Skeleton className='h-[25px] w-[100px]' />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* <Features /> */}
      </div>
    </>
  )
}

export default Stats
