'use client'

import Image from 'next/image'
import React from 'react'
import { useTranslation } from 'react-i18next'

import { OutlinedButton } from '@/components/buttons/Button'

import { Grid } from '../Ecosystem/Grid'

function Perps() {
  const { t } = useTranslation()
  // const { currentProject } = useProject()

  const boxStyle =
    'm-1 bg-gradient-radial via/transparent flex flex-col items-center justify-center gap-3 rounded-xl border border-primary-500/10 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-primary-500/10 from-0% to-neutral-900/30 to-70% p-6'

  return (
    <div className='relative w-full pb-20 lg:pb-36'>
      <div className='relative'>
        <Grid />
      </div>
      <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1100px] xl:px-0'>
        <div className='flex w-full flex-col items-center justify-center py-[80px] md:py-[138px]'>
          <Image src='/projects/ionex/logo.svg' alt='logo' width={100} height={100} className='h-20 w-40' />
          <p className='text-base font-bold lg:text-4xl'>{t('Trade like institutions. Own like DeFi')}</p>
        </div>
        <Image src='/projects/ionex/perps.svg' alt='bg' width={100} height={100} className='h-full w-full' />
        <div className='grid !auto-cols-max grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3'>
          <div className='flex rounded-2xl border border-primary-500/10'>
            <div className={boxStyle}>
              <Image src='/projects/ionex/key.svg' alt='key' width={100} height={100} className='h-[50px] w-[50px]' />
              <span className='text-base font-medium text-white lg:text-xl'>{t('True non custodial trading')}</span>
              <span className='text-center text-xs text-neutral-400 lg:text-sm'>
                {t(
                  'Your assets never leave the blockchain. Trade directly from your own keys with institutional-grade security protocols. No custody risks, no counterparty exposure.',
                )}
              </span>
            </div>
          </div>
          <div className='flex rounded-2xl border border-primary-500/10'>
            <div className={boxStyle}>
              <Image src='/projects/ionex/drop.svg' alt='drop' width={100} height={100} className='h-[50px] w-[50px]' />
              <span className='text-base font-medium text-white lg:text-xl'>{t('Deep aggregated liquidity')}</span>
              <span className='text-center text-xs text-neutral-400 lg:text-sm'>
                {t(
                  'Access the CEX like liquidity on-chain. Liquidity is aggregated rather than fragmented. Our Solver Network provides deep liquidity sourced from top exchanges.',
                )}
              </span>
            </div>
          </div>
          <div className='flex rounded-2xl border border-primary-500/10'>
            <div className={boxStyle}>
              <Image
                src='/projects/ionex/chart.svg'
                alt='chart'
                width={100}
                height={100}
                className='h-[50px] w-[50px]'
              />
              <span className='text-base font-medium text-white lg:text-xl'>{t('Professional trading tools')}</span>
              <span className='text-center text-xs text-neutral-400 lg:text-sm'>
                {t(
                  'Advanced charting, real-time analytics, and portfolio management. Everything professional traders need to maximize their edge in volatile markets.',
                )}
              </span>
            </div>
          </div>
          <div className='flex rounded-2xl border border-primary-500/10 lg:col-span-2'>
            <div className={`${boxStyle} lg:!flex-row`}>
              <div className='flex items-end gap-2 lg:flex-col lg:items-center lg:justify-center lg:gap-0'>
                <span className='text-ionex-gardient text-2xl font-bold leading-none lg:text-[50px]'>{t('Up to')}</span>
                <span className='text-ionex-gardient text-4xl font-bold leading-none lg:text-[80px]'>{t('60x')}</span>
                <span className='text-ionex-gardient pb-1 text-2xl font-bold leading-none lg:text-[50px]'>
                  {t('leverage')}
                </span>
              </div>
              <div className='flex flex-col items-start justify-start gap-3'>
                <span className='text-base font-medium text-white lg:text-xl'>{t('Capital Efficient')}</span>
                <span className='text-start text-xs text-neutral-400 lg:text-sm'>
                  {t(
                    'Our architecture is highly capital-efficient. Our just-in-time secure and decentralized liquidity allows for the most liquid trading market at low costs.',
                  )}
                </span>
                <OutlinedButton
                  // onClick={() => window.open('https://pro.ionex.trade/trade/BTCUSDT', '_blank')}
                  className='w-full'
                  disabled
                >
                  {t('Coming Soon')}
                </OutlinedButton>
              </div>
            </div>
          </div>
          <div className='flex rounded-2xl border border-primary-500/10'>
            <div className={boxStyle}>
              <Image
                src='/projects/ionex/lighting.svg'
                alt='lightning'
                width={100}
                height={100}
                className='h-[50px] w-[50px]'
              />
              <span className='text-base font-medium text-white lg:text-xl'>{t('Lightning-fast execution')}</span>
              <span className='text-center text-xs text-neutral-400 lg:text-sm'>
                {t(
                  'Sub-second trade execution with minimal slippage. Professional hotkeys and advanced order types designed for high-frequency traders.',
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Perps
