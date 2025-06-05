'use client'

import React, { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { EmphasisButton } from '@/components/buttons/Button'
import ClaimDropdown from '@/components/dropdown/ClaimDropdown'
import IconGroup from '@/components/icongroup'
import CircleImage from '@/components/image/CircleImage'
import Table from '@/components/table'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { useClaimBribesAndFees, useClaimRebase } from '@/state/rewards'
import { ChevronDownIcon, InfoIcon } from '@/svgs'

import { NoRewards } from './NoRewards'

export default function CurrentRewards({ rewards, veNft }) {
  const [currentPage, setCurrentPage] = useState(1)
  const [sort, setSort] = useState({})
  const [claimingId, setClaimingId] = useState(null)
  const [enhancedClaiming, setEnhancedClaiming] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const toggleButtonRefs = useRef({})
  const { data: protocolToken } = useProtocolToken()
  const { mutateAsync: claimRebase, isPending: rebasePending } = useClaimRebase()
  const { t } = useTranslation()
  const { currentProject } = useProject()
  const { mutateAsync: claimBribesAndFees, isPending: isBribesAndFeesPending } = useClaimBribesAndFees()
  const hasRewards = useMemo(
    () => (rewards.length > 1 ? true : rewards.length === 1 ? !rewards[0].rebase_amount.isZero() : false),
    [rewards],
  )
  // const { data: bribeRewards } = useGetBribeRewards({ pool: rewards[0], veNft: currentProject.veToken })
  // const { data: feeRewards } = useGetFeeRewards({ pool: rewards[0], veNft: currentProject.veToken })

  const sortOptions = [
    {
      label: t('ID'),
      value: 'id',
      width: 'lg:w-[30%]',
      isDesc: true,
    },
    {
      label: t('Type of Reward'),
      value: 'type',
      width: 'lg:w-[30%]',
      isDesc: true,
    },
    {
      label: t('Tokens'),
      value: 'tokens',
      width: 'lg:flex-1',
      isDesc: true,
    },
    {
      label: (
        <div className='hidden items-center justify-end gap-2 lg:flex'>
          {t('Enhanced Claiming')}
          <button
            type='button'
            className={`h-[18px] w-9 rounded-full transition-colors duration-200 ease-in-out ${
              enhancedClaiming ? 'bg-primary-600' : 'bg-neutral-700'
            }`}
            onClick={() => setEnhancedClaiming(!enhancedClaiming)}
            aria-label={t('Toggle enhanced claiming')}
          >
            <div
              className={`h-3 w-3 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
                enhancedClaiming ? 'translate-x-[22px]' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      ),
      value: 'action',
      width: 'lg:w-fit',
      disabled: true,
    },
  ]

  const handleDropdownToggle = useCallback(
    poolAddress => {
      if (openDropdown === poolAddress) {
        setOpenDropdown(null)
      } else {
        setOpenDropdown(poolAddress)
      }
    },
    [openDropdown],
  )

  const finalVeNFTs = useMemo(
    () =>
      rewards
        .map(pool => {
          const isVeNFT = pool && Number(pool.id) > 0
          if (isVeNFT && !pool.rebase_amount.isZero()) {
            const isDisabled = claimingId === pool.id || rebasePending
            return {
              id: (
                <div className='flex items-center gap-3'>
                  <CircleImage className='h-7 w-7' src={currentProject.branding.tokenLogo} alt='token logo' />
                  <TextHeading>
                    {`${currentProject.veNft.name}`} #{pool.id}
                  </TextHeading>
                </div>
              ),
              type: <Paragraph>{t('Rebase')}</Paragraph>,
              tokens: (
                <div className='flex items-center gap-1'>
                  <Paragraph>${formatAmount(pool.rebase_amount.times(protocolToken?.price ?? 0))}</Paragraph>
                  <InfoIcon className='h-4 w-4 stroke-neutral-400' data-tooltip-id={`vethe-${pool.id}`} />
                  <CustomTooltip className='min-w-[136px] border border-neutral-600' id={`vethe-${pool.id}`}>
                    <div className='flex flex-col gap-1'>
                      <Paragraph className='text-xs font-medium text-neutral-400'>{t('Rebase')}</Paragraph>
                      <p>
                        {formatAmount(pool.rebase_amount)} {currentProject.token.symbol}
                      </p>
                    </div>
                  </CustomTooltip>
                </div>
              ),
              action: (
                <div className='relative flex items-center'>
                  <EmphasisButton
                    className={`w-full lg:w-fit ${
                      isDisabled ? 'cursor-not-allowed bg-neutral-700 opacity-50 hover:bg-neutral-700' : ''
                    }`}
                    onClick={() => {
                      if (isDisabled) return
                      setClaimingId(pool.id)
                      claimRebase(
                        { veNft: pool },
                        {
                          onSuccess: () => {
                            setClaimingId(null)
                          },
                          onError: () => setClaimingId(null),
                        },
                      )
                    }}
                    disabled={isDisabled}
                  >
                    {claimingId === pool.id ? t('Claiming...') : t('Claim')}
                  </EmphasisButton>
                  {enhancedClaiming && <div className='ml-2 w-6' />}
                </div>
              ),
            }
          }
          if (!isVeNFT) {
            const isDisabled = claimingId === pool.address || isBribesAndFeesPending
            const hasIncentives = pool.rewards.slice(2).length > 0
            const hasFees = pool.rewards.slice(0, 2).length > 0
            const hasClaimableRewards = hasIncentives || hasFees

            if (!toggleButtonRefs.current[pool.address]) {
              toggleButtonRefs.current[pool.address] = React.createRef()
            }

            return {
              id: (
                <div className='flex items-center gap-3'>
                  <IconGroup
                    className='-space-x-2'
                    classNames={{
                      image: 'outline-2 w-7 h-7',
                    }}
                    logo1={pool.token0.logoURI}
                    logo2={pool.token1.logoURI}
                  />
                  <div className='flex flex-col'>
                    <TextHeading>{pool.symbol}</TextHeading>
                    <Paragraph className='text-sm'>{t(pool.title)}</Paragraph>
                  </div>
                </div>
              ),
              type: <Paragraph>{`${t('Incentives')} + ${t('Fees')}`}</Paragraph>,
              tokens: (
                <div className='flex items-center gap-1'>
                  <Paragraph>${formatAmount(pool.totalUsd)}</Paragraph>
                  <InfoIcon className='h-4 w-4 stroke-neutral-400' data-tooltip-id={`projected-${pool.address}`} />
                  <CustomTooltip className='min-w-[136px] border border-neutral-600' id={`projected-${pool.address}`}>
                    <div className='flex flex-col gap-2'>
                      {pool.rewards && pool.rewards.length > 0 && (
                        <>
                          {pool.rewards.filter(reward => reward.isFee).length > 0 && (
                            <div className='flex flex-col gap-1'>
                              <Paragraph className='text-xs font-medium text-neutral-400'>{t('Fees')}</Paragraph>
                              {pool.rewards
                                .filter(reward => reward.isFee)
                                .map((reward, index) => (
                                  <p key={`fee-${index}`}>
                                    {`${formatAmount(reward.amount, false, 5)} ${reward.symbol}`}
                                  </p>
                                ))}
                            </div>
                          )}
                          {pool.rewards.filter(reward => !reward.isFee).length > 0 && (
                            <div className='flex flex-col gap-1'>
                              <Paragraph className='text-xs font-medium text-neutral-400'>{t('Incentives')}</Paragraph>
                              {pool.rewards
                                .filter(reward => !reward.isFee)
                                .map((reward, index) => (
                                  <p key={`incentive-${index}`}>
                                    {`${formatAmount(reward.amount, false, 5)} ${reward.symbol}`}
                                  </p>
                                ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </CustomTooltip>
                </div>
              ),
              action: (
                <div className='relative flex items-center'>
                  <EmphasisButton
                    className={`w-full lg:w-fit ${
                      isDisabled ? 'cursor-not-allowed bg-neutral-700 opacity-50 hover:bg-neutral-700' : ''
                    }`}
                    onClick={() => {
                      if (isDisabled) return
                      setClaimingId(pool.address)
                      claimBribesAndFees(
                        { pool, veNft },
                        {
                          onSuccess: () => setClaimingId(null),
                          onError: () => setClaimingId(null),
                        },
                      )
                    }}
                    disabled={isDisabled}
                  >
                    {claimingId === pool.address ? t('Claiming...') : t('Claim')}
                  </EmphasisButton>
                  {enhancedClaiming && (
                    <>
                      {hasClaimableRewards ? (
                        <>
                          <button
                            ref={toggleButtonRefs.current[pool.address]}
                            type='button'
                            className='ml-2 rounded-full p-1 hover:bg-neutral-700'
                            onClick={() => handleDropdownToggle(pool.address)}
                            aria-label={t('Toggle enhanced claiming options')}
                          >
                            <ChevronDownIcon
                              className={`h-4 w-4 transform stroke-white transition-transform duration-200 ${
                                openDropdown === pool.address ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          <ClaimDropdown
                            pool={pool}
                            veNft={veNft}
                            isOpen={openDropdown === pool.address}
                            setIsOpen={setOpenDropdown}
                            toggleButtonRef={toggleButtonRefs.current[pool.address]}
                          />
                        </>
                      ) : (
                        <div className='ml-2 w-6' />
                      )}
                    </>
                  )}
                </div>
              ),
            }
          }
          return null
        })
        .filter(Boolean),
    [
      rewards,
      protocolToken?.price,
      t,
      claimingId,
      rebasePending,
      isBribesAndFeesPending,
      claimBribesAndFees,
      claimRebase,
      currentProject.branding.tokenLogo,
      currentProject.token.symbol,
      currentProject.veNft.name,
      veNft,
      enhancedClaiming,
      openDropdown,
      handleDropdownToggle,
    ],
  )

  return hasRewards ? (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-end gap-2 lg:hidden'>
        <Paragraph>{t('Enhanced Claiming')}</Paragraph>
        <button
          type='button'
          className={`h-[18px] w-9 rounded-full transition-colors duration-200 ease-in-out ${
            enhancedClaiming ? 'bg-primary-600' : 'bg-neutral-700'
          }`}
          onClick={() => setEnhancedClaiming(!enhancedClaiming)}
          aria-label={t('Toggle enhanced claiming')}
        >
          <div
            className={`h-3 w-3 transform rounded-full bg-white transition-transform duration-200 ease-in-out ${
              enhancedClaiming ? 'translate-x-[22px]' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
      <Table
        sortOptions={sortOptions}
        data={finalVeNFTs.map(pool => ({
          ...pool,
          action: React.cloneElement(pool.action, {
            disabled:
              (claimingId === pool.id && rebasePending) || (claimingId === pool.address && isBribesAndFeesPending),
          }),
        }))}
        sort={sort}
        setSort={setSort}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </div>
  ) : (
    <NoRewards />
  )
}
