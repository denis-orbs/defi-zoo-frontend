'use client'

import BigNumber from 'bignumber.js'
import { useRouter } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import Highlight from '@/components/highlight'
import CircleImage from '@/components/image/CircleImage'
import SearchInput from '@/components/input/SearchInput'
import MyIntegralPositionCard from '@/components/integral/positions/MyIntegralPositionCard'
import ClaimAllMerklReward from '@/components/merklReward/ClaimAllMerklReward'
import PerpsDashboard from '@/components/perpsDashboard'
import Toggle from '@/components/toggle'
// import NextImage from '@/components/common/NextImage'
import { Paragraph, TextHeading } from '@/components/typography'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { GAMMA_TYPES, PAIR_TYPES, PoolType } from '@/constant'
import { useProject } from '@/context/ProjectProvider'
import useWallet from '@/hooks/useWallet'
import { cn, collectExtraRewardTokens, formatAmount } from '@/lib/utils'
import ManualPosition from '@/modules/Position/ManualPosition'
import NotStaked from '@/modules/Position/NotStaked'
import Staked from '@/modules/Position/Staked'
import { useUserManualPositions } from '@/state/algebra/hooks'
import { useProtocolTokens } from '@/state/assets'
import { usePools } from '@/state/pools'
import { useClaimAllGaugeRewards } from '@/state/pools/hooks'
import { useGetAllRewards } from '@/state/rewards'
import useUserVeNFTs from '@/state/veNFT/hooks'
import { InfoCircleWhite } from '@/svgs'

import NotConnected from './NotConnected'

/**
 * @i18n
 * Assets
 * All Positions
 * Manual
 * My Positions
 * Staked Only
 * Choose Category
 * Harvest
 * Voting Rewards
 * No Position Found
 * No positions to display
 * Add liquidity to get started
 * Explore Pools
 * {{token}} Holdings
 * {{token}} Farmed
 */

export default function HoldingsPage() {
  const { t } = useTranslation()

  const FILTERS = {
    All: t('All Positions'),
    ICHI: 'ICHI',
    Gamma: 'Gamma',
    DefiEdge: 'DefiEdge',
    Manual: t('Manual'),
    Legacy: 'V1',
  }
  const { account } = useWallet()
  const [stakedOnly, setStakedOnly] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [filter, setFilter] = useState(FILTERS.All)
  const router = useRouter()
  const { push } = router
  const { data: veNfts } = useUserVeNFTs()
  const { data: userManuals } = useUserManualPositions()
  const { protocolToken, optionsToken, bribeToken } = useProtocolTokens()
  const {
    data: { totalUsd },
  } = useGetAllRewards()
  const { data: pools } = usePools()

  const userPools = useMemo(() => pools.filter(item => item?.account?.totalLp?.gt(0) ?? false), [pools])
  const integralPools = useMemo(
    () => pools.filter(p => p.type === PoolType.INTEGRAL && p.positions?.length > 0),
    [pools],
  )

  const { mutate: onGaugeAllHarvest, isPending: pending } = useClaimAllGaugeRewards()
  const farmedPools = pools.filter(item => item?.account?.earnedUsd?.gt(0)) ?? []

  const extraRewardTokensByGauge = collectExtraRewardTokens(farmedPools)

  const { currentProject } = useProject()
  const isProtocolTokenLive = isFeatureEnabled(currentProject.chain.id, FeatureFlag.ProtocolTokenIsLive)
  const isMerklRewardsEnabled = isFeatureEnabled(currentProject.chain.id, FeatureFlag.MerklRewards)
  const isPerpsFugazziEnabled = isFeatureEnabled(currentProject.chain.id, FeatureFlag.IsPerpsFugazzi)
  const veNFTholdings = useMemo(
    () => veNfts?.reduce((sum, curr) => sum.plus(curr.voting_amount), new BigNumber(0)),
    [veNfts],
  )

  const totalFarmed = useMemo(
    () => pools?.reduce((sum, curr) => sum.plus(curr?.account?.gaugeEarned ?? new BigNumber(0)), new BigNumber(0)),
    [pools],
  )

  const userTotalTvl = useMemo(() => {
    // Calculate TVL from regular pools
    const poolsTvl =
      pools?.reduce((sum, pool) => {
        if (pool?.account?.totalUsd) {
          return sum.plus(pool.account.totalUsd)
        }
        return sum
      }, new BigNumber(0)) ?? new BigNumber(0)

    // Calculate TVL from manual positions
    const manualTvl =
      userManuals?.reduce((sum, manual) => {
        if (manual?.totalUsd) {
          return sum.plus(manual.totalUsd)
        }
        return sum
      }, new BigNumber(0)) ?? new BigNumber(0)

    // Calculate TVL from integral pools
    const integralTvl =
      integralPools?.reduce((sum, pool) => {
        if (pool?.positions?.length > 0) {
          const poolTvl = pool.positions.reduce((posSum, position) => {
            if (position?.totalUsd) {
              return posSum.plus(position.totalUsd)
            }
            return posSum
          }, new BigNumber(0))
          return sum.plus(poolTvl)
        }
        return sum
      }, new BigNumber(0)) ?? new BigNumber(0)

    return poolsTvl.plus(manualTvl).plus(integralTvl)
  }, [pools, userManuals, integralPools])

  const filteredPools = useMemo(() => {
    let result = []
    const stakedPools = userPools?.filter(ele => (stakedOnly ? (ele?.account?.gaugeBalance?.gt(0) ?? false) : true))
    let validPools
    let validManuals

    switch (filter) {
      case FILTERS.ICHI:
        result = stakedPools.filter(ele => ele.title.includes('Single'))
        break

      case FILTERS.DefiEdge:
        result = stakedPools.filter(ele => ele.title.includes('DefiEdge'))
        break

      case FILTERS.Legacy:
        result = stakedPools.filter(ele =>
          ['stable', 'volatile', PAIR_TYPES.CLASSIC.toLowerCase()].includes(ele.type.toLowerCase()),
        )
        break

      case FILTERS.Gamma:
        result = stakedPools.filter(ele => GAMMA_TYPES.includes(ele.type))
        break

      case FILTERS.Manual:
        result = [...(userManuals ?? []), ...(integralPools ?? [])]
        break

      default:
        validPools = stakedOnly ? stakedPools : userPools
        validManuals = userManuals || []
        result = [...(validPools ?? []), ...(validManuals ?? []), ...(integralPools ?? [])]
        break
    }

    const finalResult = !searchText
      ? result
      : result.filter(item => {
          if (!item || !item.symbol) return false

          const withSpace = item.symbol.replace('/', ' ')
          const withComma = item.symbol.replace('/', ',')
          return (
            item.symbol.toLowerCase().includes(searchText.toLowerCase()) ||
            withSpace.toLowerCase().includes(searchText.toLowerCase()) ||
            withComma.toLowerCase().includes(searchText.toLowerCase())
          )
        })

    return finalResult
  }, [
    userPools,
    userManuals,
    integralPools,
    filter,
    searchText,
    stakedOnly,
    FILTERS.DefiEdge,
    FILTERS.Gamma,
    FILTERS.ICHI,
    FILTERS.Legacy,
    FILTERS.Manual,
  ])

  useEffect(() => {
    // Prefetch the dashboard page
    router.prefetch('/dashboard/lock')
    router.prefetch('/dashboard/vote')
    router.prefetch('/dashboard/delegation')
    router.prefetch('/dashboard/rewards')
    router.prefetch('/dashboard/options')
  }, [router])

  return (
    <div className='flex flex-col gap-4'>
      {account ? (
        <div className='flex flex-col gap-10'>
          {isPerpsFugazziEnabled && <PerpsDashboard userTvl={userTotalTvl} />}
          {isProtocolTokenLive && (
            <>
              <h2>{t('Assets')}</h2>
              <div className='grid grid-cols-2 items-center gap-2 lg:flex lg:flex-row lg:gap-6'>
                <Box className='flex flex-col gap-2 lg:w-full'>
                  <div className='flex items-center gap-1'>
                    <CircleImage className='h-5 w-5' src={currentProject.token.logoURI} alt={t('token logo')} />
                    <TextHeading className='text-xl'>{formatAmount(protocolToken?.formattedBalance || 0)}</TextHeading>
                    <span className='text-sm text-neutral-200'>{`($${formatAmount((protocolToken?.price ?? 0) * (protocolToken?.formattedBalance ?? 0), false, 2)})`}</span>
                  </div>
                  <Paragraph className='text-xs'>
                    {t('{{token}} Holdings', { token: currentProject.token.symbol })}
                  </Paragraph>
                </Box>
                <Box className='flex flex-col gap-2 lg:w-full'>
                  <div className='flex items-center gap-1'>
                    <CircleImage className='h-5 w-5' src={currentProject.oToken.logoURI} alt={t('oToken logo')} />
                    <TextHeading className='text-xl'>{formatAmount(optionsToken?.formattedBalance || 0)}</TextHeading>
                    <span className='text-sm text-neutral-200'>{`($${formatAmount((optionsToken?.price ?? 0) * (optionsToken?.formattedBalance ?? 0), false, 2)})`}</span>
                  </div>
                  <Paragraph className='text-xs'>
                    {t('{{token}} Holdings', { token: currentProject.oToken.symbol })}
                  </Paragraph>
                </Box>
                <Box className='flex flex-col gap-2 lg:w-full'>
                  <div className='flex items-center gap-1'>
                    <CircleImage className='h-5 w-5' src={currentProject.oToken.logoURI} alt={t('oToken logo')} />
                    <TextHeading className='text-xl'>{formatAmount(totalFarmed)}</TextHeading>
                    <span className='text-sm text-neutral-200'>{`($${formatAmount((optionsToken?.price ?? 0) * (totalFarmed ?? 0), false, 2)})`}</span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <Paragraph className='text-xs'>
                      {t('{{token}} Farmed', { token: currentProject.oToken.symbol })}
                    </Paragraph>
                    {farmedPools.length > 0 && (
                      <div
                        className={cn(
                          'cursor-pointer text-xs font-medium text-primary-600 transition-all duration-150 ease-out hover:text-primary-700',
                          pending && 'text-neutral-700',
                        )}
                        onClick={() => {
                          if (!pending) {
                            onGaugeAllHarvest({
                              gaugeAddresses: farmedPools.map(pool => pool.gauge.address),
                              amount: formatAmount(totalFarmed),
                              extraRewardTokensByGauge,
                            })
                          }
                        }}
                      >
                        {t('Harvest')}
                      </div>
                    )}
                  </div>
                </Box>
                <Box className='flex flex-col gap-2 lg:w-full'>
                  <div className='flex items-center gap-1'>
                    <CircleImage className='h-5 w-5' src={currentProject.bToken.logoURI} alt={t('bToken logo')} />
                    <TextHeading className='text-xl'>{formatAmount(bribeToken?.formattedBalance || 0)}</TextHeading>
                    <span className='text-sm text-neutral-200'>{`($${formatAmount((bribeToken?.price ?? 0) * (bribeToken?.formattedBalance ?? 0), false, 2)})`}</span>
                  </div>
                  <Paragraph className='text-xs'>
                    {t('{{token}} Holdings', { token: currentProject.bToken.symbol })}
                  </Paragraph>
                </Box>
                <Box className='flex flex-col gap-2 lg:w-full'>
                  <div className='flex items-center gap-1'>
                    <CircleImage className='h-5 w-5' src={currentProject.veNft.logoURI} alt={t('veToken logo')} />
                    <TextHeading className='text-xl'>{formatAmount(veNFTholdings)}</TextHeading>
                  </div>
                  <Paragraph className='text-xs'>
                    {t('{{token}} Holdings', { token: currentProject.veNft.symbol })}
                  </Paragraph>
                </Box>
                <Box className='flex flex-col gap-2 lg:w-full'>
                  <div className='flex items-center gap-1'>
                    <TextHeading className='text-xl'>${formatAmount(totalUsd)}</TextHeading>
                  </div>
                  <Paragraph className='text-xs'>{t('Voting Rewards')}</Paragraph>
                </Box>
              </div>
            </>
          )}

          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-3'>
              <div className='flex items-center justify-between'>
                <TextHeading className='text-xl'>{t('My Liquidity Pools')}</TextHeading>
                <Toggle
                  className='lg:hidden'
                  checked={stakedOnly}
                  onChange={() => setStakedOnly(!stakedOnly)}
                  toggleId='active'
                  label={t('Staked Only')}
                />
              </div>
              <div className='flex w-full flex-col justify-between gap-4 lg:w-auto lg:flex-row lg:gap-2'>
                <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
                  <SearchInput
                    className='w-full lg:w-auto'
                    val={searchText}
                    setVal={setSearchText}
                    placeholder={t('Search pools')}
                  />
                  <Dropdown
                    className='w-full lg:w-[200px]'
                    data={Object.values(FILTERS).map(item => ({
                      label: item,
                    }))}
                    selected={filter}
                    setSelected={ele => setFilter(ele.label)}
                    placeHolder={t('Choose Category')}
                  />
                  <Toggle
                    className='hidden lg:flex'
                    checked={stakedOnly}
                    onChange={() => setStakedOnly(!stakedOnly)}
                    toggleId='active'
                    label={t('Staked Only')}
                  />
                </div>
                {isMerklRewardsEnabled && <ClaimAllMerklReward />}
              </div>
            </div>
            {filteredPools?.length > 0 || integralPools.length > 0 ? (
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4'>
                {filteredPools.map((pool, idx) =>
                  pool.type === 'Manual' ? (
                    <ManualPosition pool={pool} key={`pool-${idx}`} />
                  ) : pool.type === PoolType.INTEGRAL ? (
                    <MyIntegralPositionCard pool={pool} key={`pool-${idx}`} />
                  ) : (
                    <React.Fragment key={`pool-${idx}`}>
                      {pool.account?.gaugeBalance?.gt(0) && <Staked pool={pool} />}
                      {!stakedOnly && pool.account?.lpBalance?.gt(0) && <NotStaked pool={pool} />}
                    </React.Fragment>
                  ),
                )}
              </div>
            ) : (
              <div className='flex w-full flex-col items-center justify-center gap-4 px-6 py-[120px]'>
                <Highlight>
                  <InfoCircleWhite className='h-4 w-4' />
                </Highlight>
                <div className='flex flex-col items-center gap-3'>
                  <h2>{t('No Position Found')}</h2>
                  <Paragraph className='mt-3 text-center'>
                    {t('No positions to display')}
                    <br />
                    {t('Add liquidity to get started')}
                  </Paragraph>
                </div>
                <PrimaryButton onClick={() => push('/pools')}>{t('Explore Pools')}</PrimaryButton>
              </div>
            )}
          </div>
        </div>
      ) : (
        <NotConnected />
      )}
    </div>
  )
}
