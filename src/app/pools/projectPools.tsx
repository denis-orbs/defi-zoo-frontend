import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import React from 'react'

import AprDisplay from '@/components/apr'
import Box from '@/components/box'
import IconGroup from '@/components/icongroup'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Pool, usePromotedPools } from '@/state/pools'

export default function ProjectPools({ initialPools }: { initialPools?: Pool[] } = {}) {
  const { data: pools } = usePromotedPools({ initialPools })
  console.log(pools, 'pools')
  const t = useTranslations()
  const { push } = useRouter()

  return (
    pools.length > 0 && (
      <>
        <div className='flex items-center justify-between'>
          <h2>{t('Our Top Pools')} </h2>
        </div>
        <div className='mt-4 flex items-center gap-8 overflow-auto pb-4'>
          {pools.map(pool => (
            <Box
              className='flex w-auto cursor-pointer flex-col gap-4'
              key={pool.address}
              onClick={() => push(`/pools/${pool.pairAddress}`)}
            >
              <div className='flex items-start justify-between gap-4'>
                <div className='flex items-center gap-3'>
                  <IconGroup
                    className='-space-x-3'
                    classNames={{
                      image: 'w-8 h-8',
                    }}
                    logo1={pool.token0.logoURI}
                    logo2={pool.token1.logoURI}
                  />
                  <div className='flex flex-col'>
                    <div className='flex items-start gap-5'>
                      <TextHeading className='text-base'>{pool.symbol.split(' ')[0]}</TextHeading>
                    </div>
                  </div>
                </div>
              </div>
              <div className='flex flex-col gap-2'>
                <div className='flex items-center justify-between'>
                  <Paragraph className='text-sm'>{t('APR')}</Paragraph>
                  <div className='flex items-center gap-1'>
                    <AprDisplay
                      apr={`${formatAmount(
                        (Number(pool.gauge.apr) || 0) +
                          (pool.extraRewards || [])
                            .filter(reward => !reward.isFinished)
                            .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0),
                        true,
                      )}%`}
                      small
                      boosted={(pool.extraRewards || []).some(reward => !reward.isFinished)}
                    />
                  </div>
                </div>
                <div className='flex items-center justify-between'>
                  <Paragraph className='text-sm'>{t('TVL')}</Paragraph>
                  <TextHeading className='text-sm'>${formatAmount(pool.gauge.tvl)}</TextHeading>
                </div>
              </div>
            </Box>
          ))}
        </div>
      </>
    )
  )
}
