'use client'

import { useRouter } from 'next/navigation'
import React, { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import useSWR from 'swr'
import { useChainId } from 'wagmi'

import PercentBadge from '@/components/badges/PercentBadge'
import Box from '@/components/box'
import { EmphasisButton } from '@/components/buttons/Button'
import BarChart from '@/components/charts/BarChart'
import HoverableChart from '@/components/charts/HoverableChart'
import LineChart from '@/components/charts/LineChart'
import NextImage from '@/components/image/NextImage'
import Skeleton from '@/components/skeleton'
import { Paragraph, TextHeading } from '@/components/typography'
import { useTokens } from '@/context/tokensContext'
import { useGlobalChartData } from '@/hooks/useGraph'
import { fetchStats } from '@/lib/api'
import { formatAmount } from '@/lib/utils'
import { usePairs } from '@/state/pairs'

import PairsTable from './pairs/PairsTable'
import TokensTable from './tokens/TokensTable'

export default function AnalyticsPage() {
  const chainId = useChainId()
  const { data: stats } = useSWR(
    ['stats api', chainId],
    { fetcher: fetchStats(chainId) },
    {
      refreshInterval: 60000,
    },
  )

  const chartData = useGlobalChartData()

  const { data: pairs } = usePairs()
  const { push } = useRouter()
  const { tokens } = useTokens()
  const { t } = useTranslation()

  const totalStats = useMemo(
    () => (!stats || !Array.isArray(stats) ? undefined : stats.find(ele => ele.type === `${chainId}-total`)),
    [chainId, stats],
  )

  return (
    <div className='flex flex-col gap-10'>
      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <h2>{t('Analytics')}</h2>
          <NextImage src='/images/algebra.svg' alt='Algebra' className='w-150 h-15' />
        </div>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
          <HoverableChart
            chartData={chartData}
            protocolData={totalStats}
            valueProperty='tvlUSD'
            title='TVL'
            ChartComponent={LineChart}
          />
          <HoverableChart
            chartData={chartData ? chartData.slice(0, chartData.length - 1) : undefined}
            protocolData={totalStats}
            valueProperty='volumeUSD'
            title='Volume (24h)'
            ChartComponent={BarChart}
          />
        </div>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          <Box className='flex flex-col gap-2'>
            <div className='flex items-start justify-between'>
              {totalStats ? (
                <>
                  <TextHeading className='text-2xl'>${formatAmount(totalStats.tvlUSD)}</TextHeading>
                  <PercentBadge value={totalStats.tvlChange} />
                </>
              ) : (
                <>
                  <Skeleton className='h-[32px] w-[160px]' />
                  <Skeleton className='h-[24px] w-[80px]' />
                </>
              )}
            </div>
            <Paragraph className='text-sm'>{t('TVL')}</Paragraph>
          </Box>
          <Box className='flex flex-col gap-2'>
            <div className='flex items-start justify-between'>
              {totalStats ? (
                <>
                  <TextHeading className='text-2xl'>${formatAmount(totalStats.volumeUSD)}</TextHeading>
                  <PercentBadge value={totalStats.volumeChange} />
                </>
              ) : (
                <>
                  <Skeleton className='h-[32px] w-[160px]' />
                  <Skeleton className='h-[24px] w-[80px]' />
                </>
              )}
            </div>
            <Paragraph className='text-sm'>{t('Volume (24h)')}</Paragraph>
          </Box>
          <Box className='flex flex-col gap-2'>
            <div className='flex items-start justify-between'>
              {totalStats ? (
                <>
                  <TextHeading className='text-2xl'>${formatAmount(totalStats.feesUSD)}</TextHeading>
                  <PercentBadge value={totalStats.feesChange} />
                </>
              ) : (
                <>
                  <Skeleton className='h-[32px] w-[160px]' />
                  <Skeleton className='h-[24px] w-[80px]' />
                </>
              )}
            </div>
            <Paragraph className='text-sm'>{t('Fees (24h)')}</Paragraph>
          </Box>
        </div>
      </div>
      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <TextHeading>{t('Top Assets')}</TextHeading>
          <EmphasisButton
            onClick={() => {
              push('/analytics/tokens')
            }}
          >
            {t('View All')}
          </EmphasisButton>
        </div>
        <TokensTable data={tokens} hidePagination />
      </div>
      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <TextHeading>{t('Top Pairs')}</TextHeading>
          <EmphasisButton
            onClick={() => {
              push('/analytics/pairs')
            }}
          >
            {t('View All')}
          </EmphasisButton>
        </div>
        <PairsTable data={pairs} hidePagination />
      </div>
    </div>
  )
}
