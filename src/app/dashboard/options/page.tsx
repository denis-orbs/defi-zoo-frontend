'use client'

/**
 * @i18n
 * {{token}} Holdings
 * Unclaimed {{token}}
 * {{token}} - Emissions Options Token
 * Redeem {{tokenA}} for {{tokenB}}
 * Exchange {{tokenA}} for {{tokenB}} at a discounted rate.
 * Exchange {{tokenA}} for {{tokenB}} with 1:1 rate.
 * Convert bribe {{tokenA}} into {{tokenB}}.
 * Use your {{tokenA}} ({{symbolA}}) and {{tokenB}} ({{symbolB}}) rewards, to increase your {{tokenC}} and {{tokenD}} holdings.
 */

import BigNumber from 'bignumber.js'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import OptionsSwap from '@/app/dashboard/options/optionsSwap'
import Box from '@/components/box'
import { TertiaryButton } from '@/components/buttons/Button'
import CircleImage from '@/components/image/CircleImage'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { cn, formatAmount, goToDoc } from '@/lib/utils'
import { useProtocolTokens } from '@/state/assets'
import { useOptionsSwapState } from '@/state/options/hooks'
import { useClaimAllGaugeRewards, usePools } from '@/state/pools'

export default function OptionsPage() {
  const { currentProject } = useProject()
  const { data: pools } = usePools()
  const { protocolToken, optionsToken, bribeToken } = useProtocolTokens()
  const farmedPools = pools.filter(item => item?.account?.gaugeEarned?.gt(0) ?? false)
  const { mutate: onGaugeAllHarvest, isPending: pendingAll } = useClaimAllGaugeRewards()
  const { t } = useTranslation()
  const { currentType, currentTokens, updateSwapType } = useOptionsSwapState()

  const totalFarmed = useMemo(
    () => pools?.reduce((sum, curr) => sum.plus(curr?.account?.gaugeEarned ?? new BigNumber(0)), new BigNumber(0)),
    [pools],
  )

  // Function to handle holdings divs clicks
  const handleHoldingsClick = useCallback(
    (type: 'protocol' | 'options' | 'bribe') => {
      updateSwapType(type)
    },
    [updateSwapType],
  )

  return (
    <div className='mx-auto flex w-full max-w-[1440px] flex-col gap-6'>
      <div className='flex flex-col gap-4'>
        <h2>{t('Options')}</h2>
        <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
          <Paragraph className='text-neutral-400'>
            {t('Options Page Description', {
              tokenA: currentProject.oToken.name,
              symbolA: currentProject.oToken.symbol,
              tokenB: currentProject.bToken.name,
              symbolB: currentProject.bToken.symbol,
              tokenC: currentProject.veNft.symbol,
              tokenD: currentProject.token.symbol,
            })}
          </Paragraph>
          <TertiaryButton
            className='min-w-fit'
            onClick={() => goToDoc(`${currentProject.socials.docs}/tokenomics/otokenomics`)}
          >
            {t('Learn More')}
          </TertiaryButton>
        </div>
      </div>

      {/* Holdings Grid */}
      <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
        <Box
          className='hidden cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800 sm:flex'
          onClick={() => handleHoldingsClick('protocol')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.token.logoURI} alt={t('token logo')} />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(protocolToken?.formattedBalance || 0, false, 1)}
            </TextHeading>
          </div>
          <Paragraph className='text-[10px] md:text-xs'>
            {t('{{token}} Holdings', { token: currentProject.token.symbol })}
          </Paragraph>
        </Box>
        <Box
          className='flex cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800'
          onClick={() => handleHoldingsClick('options')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.oToken.logoURI} alt={t('oToken logo')} />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(optionsToken?.formattedBalance || 0, false, 1)}
            </TextHeading>
          </div>
          <Paragraph className='text-[10px] md:text-xs'>
            {t('{{token}} Holdings', { token: currentProject.oToken.symbol })}
          </Paragraph>
        </Box>
        <Box className='hidden flex-col gap-2 sm:flex'>
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.oToken.logoURI} alt={t('oToken logo')} />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(totalFarmed, false, 1)}
            </TextHeading>
          </div>
          <div className='flex items-center justify-between'>
            <Paragraph className='text-[10px] md:text-xs'>
              {t('Unclaimed {{token}}', { token: currentProject.oToken.symbol })}
            </Paragraph>
            {farmedPools.length > 0 && (
              <div
                className={cn(
                  'cursor-pointer text-[10px] font-medium text-primary-600 transition-all duration-150 ease-out hover:text-primary-700 md:text-xs',
                  pendingAll && 'text-neutral-700',
                )}
                onClick={() => {
                  if (!pendingAll) {
                    onGaugeAllHarvest({
                      gaugeAddresses: farmedPools.map(pool => pool.gauge.address),
                    })
                  }
                }}
              >
                {t('Claim')}
              </div>
            )}
          </div>
        </Box>
        <Box
          className='flex cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800'
          onClick={() => handleHoldingsClick('bribe')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.bToken.logoURI} alt={t('bToken logo')} />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(bribeToken?.formattedBalance || 0, false, 1)}
            </TextHeading>
          </div>
          <Paragraph className='text-[10px] md:text-xs'>
            {t('{{token}} Holdings', { token: currentProject.bToken.symbol })}
          </Paragraph>
        </Box>
      </div>

      {/* Mobile/Tablet OptionsSwap */}
      <div className='flex w-full flex-col gap-6 lg:hidden'>
        <OptionsSwap initialInputSymbol={currentTokens.input} initialOutputSymbol={currentTokens.output} />
      </div>

      {/* Desktop Layout */}
      <div className='hidden flex-col gap-6 lg:flex lg:flex-row lg:items-start'>
        <div className='w-full lg:sticky lg:top-[200px] lg:order-1 lg:w-[40%] 2xl:w-[40%]'>
          <OptionsSwap initialInputSymbol={currentTokens.input} initialOutputSymbol={currentTokens.output} />
        </div>
        <div className='flex flex-1 flex-col gap-6 lg:order-2 lg:w-[60%] 2xl:w-[60%]'>
          <div className='flex flex-col gap-6 rounded-2xl bg-neutral-900 p-6'>
            <TextHeading className='text-xl font-medium'>
              {t('{{token}} - Emissions Options Token', { token: currentProject.oToken.name })}
            </TextHeading>

            <div className='grid gap-4 lg:grid-cols-1'>
              <div
                className={cn(
                  'flex cursor-pointer flex-col gap-2 rounded-xl border-transparent bg-neutral-800/50 p-4 transition-colors hover:bg-neutral-700/50',
                  currentType === 'protocol' && 'ring-2 ring-primary-500',
                )}
                onClick={() => handleHoldingsClick('protocol')}
              >
                <TextHeading className='text-lg'>
                  {t('Redeem {{tokenA}} for {{tokenB}}', {
                    tokenA: currentProject.oToken.symbol,
                    tokenB: currentProject.token.symbol,
                  })}
                </TextHeading>
                <Paragraph className='text-sm text-neutral-400'>
                  {t('Exchange {{tokenA}} for {{tokenB}} at a discounted rate.', {
                    tokenA: currentProject.oToken.name,
                    tokenB: currentProject.token.name,
                  })}
                </Paragraph>
              </div>

              <div
                className={cn(
                  'flex cursor-pointer flex-col gap-2 rounded-xl border-transparent bg-neutral-800/50 p-4 transition-colors hover:bg-neutral-700/50',
                  currentType === 'options' && 'ring-2 ring-primary-500',
                )}
                onClick={() => handleHoldingsClick('options')}
              >
                <TextHeading className='text-lg'>
                  {t('Redeem {{tokenA}} for {{tokenB}}', {
                    tokenA: currentProject.oToken.symbol,
                    tokenB: currentProject.veNft.symbol,
                  })}
                </TextHeading>
                <Paragraph className='text-sm text-neutral-400'>
                  {t('Exchange {{tokenA}} for {{tokenB}} with 1:1 rate.', {
                    tokenA: currentProject.oToken.name,
                    tokenB: currentProject.veNft.symbol,
                  })}
                </Paragraph>
              </div>

              <div
                className={cn(
                  'flex cursor-pointer flex-col gap-2 rounded-xl border-transparent bg-neutral-800/50 p-4 transition-colors hover:bg-neutral-700/50',
                  currentType === 'bribe' && 'ring-2 ring-primary-500',
                )}
                onClick={() => handleHoldingsClick('bribe')}
              >
                <TextHeading className='text-lg'>
                  {t('Redeem {{tokenA}} for {{tokenB}}', {
                    tokenA: currentProject.bToken.symbol,
                    tokenB: currentProject.veNft.symbol,
                  })}
                </TextHeading>
                <Paragraph className='text-sm text-neutral-400'>
                  {t('Convert bribe {{tokenA}} into {{tokenB}}.', {
                    tokenA: currentProject.veNft.symbol,
                    tokenB: currentProject.veNft.symbol,
                  })}
                </Paragraph>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
