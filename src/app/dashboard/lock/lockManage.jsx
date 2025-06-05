/**
 * @i18n
 * Max lock this {{symbol}} automatically every epoch
 * 2 weeks
 * 6 months
 * 1 year
 * 2 years
 * Extend
 * Increase
 */

'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Info } from '@/components/alert'
import { OutlinedButton, PrimaryButton } from '@/components/buttons/Button'
import BalanceInput from '@/components/input/BalanceInput'
import DateInput from '@/components/input/DateInput'
import { ModalBody } from '@/components/modal'
import Selection from '@/components/selection'
import Toggle from '@/components/toggle'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { PERIOD_TIMESTAMPS, usePeriodLevels } from '@/hooks/usePeriodLevels'
import { warnToast } from '@/lib/notify'
import { cn, formatAmount, isInvalidAmount } from '@/lib/utils'
import { useExtendVeNFTLock, useIncreaseVeNFTAmount, useUnlockPermanentVeNFT } from '@/state/veNFT/hooks'
import { InfoCircleWhite } from '@/svgs'

const week = 86400 * 7 * 1000
const minTimeStamp = PERIOD_TIMESTAMPS.TWO_WEEKS
const maxTimeStamp = PERIOD_TIMESTAMPS.TWO_YEARS
const maxTimes = Math.floor((new Date().getTime() + maxTimeStamp) / week) * week
const maxDate = new Date(maxTimes)

const timeStamps = [
  PERIOD_TIMESTAMPS.TWO_WEEKS,
  PERIOD_TIMESTAMPS.SIX_MONTHS,
  PERIOD_TIMESTAMPS.ONE_YEAR,
  PERIOD_TIMESTAMPS.TWO_YEARS,
]

export default function LockManage({ selected, protocolToken }) {
  const [isExtend, setIsExtend] = useState(true)
  const [showVotingPowerWarning, setShowVotingPowerWarning] = useState(false)
  const [amount, setAmount] = useState('')
  const [periodLevel, setPeriodLevel] = useState(3)
  const [isPermanent, setIsPermanent] = useState(false)
  const { currentProject } = useProject()
  const periodLevels = usePeriodLevels()

  const { mutateAsync: extendLock, isPending: extendPending } = useExtendVeNFTLock()
  const { mutateAsync: increaseLock, isPending: increasePending } = useIncreaseVeNFTAmount()
  const { mutateAsync: unlockPermanent, isPending: unlockPending } = useUnlockPermanentVeNFT()
  const { t } = useTranslation()

  const minDate = useMemo(() => {
    try {
      if (selected.expire <= 0) {
        const currentWeek = Math.floor(new Date().getTime() / week) * week
        return new Date(currentWeek)
      }
      const proposedTime = Math.min(selected.lockedEnd * 1000 + minTimeStamp, maxTimes)
      // Ensure the timestamp is valid
      if (!Number.isFinite(proposedTime) || proposedTime <= 0) {
        return new Date(Math.floor(new Date().getTime() / week) * week)
      }
      return new Date(proposedTime)
    } catch (error) {
      console.error('Error calculating minDate:', error)
      return new Date(Math.floor(new Date().getTime() / week) * week)
    }
  }, [selected])

  const [selectedDate, setSelectedDate] = useState(() => {
    try {
      // If NFT is expired/new, use maxDate
      if (selected.expire <= 0) {
        return maxDate
      }
      // Otherwise use max timestamp from current time
      const period = new Date().getTime() + maxTimeStamp
      return new Date(Math.floor(period / week) * week)
    } catch (error) {
      console.error('Error setting initial selectedDate:', error)
      return new Date(Math.floor(new Date().getTime() / week) * week)
    }
  })

  const lockSelections = useMemo(() => {
    // If NFT is max locked, only show Increase option
    if (selected.expire <= 0) {
      return [
        {
          label: t('Increase'),
          active: true,
          onClickHandler: () => {
            setIsExtend(false)
          },
        },
      ]
    }

    // Otherwise show both options
    return [
      {
        label: t('Extend'),
        active: isExtend,
        onClickHandler: () => {
          setIsExtend(true)
        },
      },
      {
        label: t('Increase'),
        active: !isExtend,
        onClickHandler: () => {
          setIsExtend(false)
        },
      },
    ]
  }, [isExtend, selected, t])

  const extendVotingPower = useMemo(
    () =>
      isPermanent
        ? selected.amount
        : selected.amount.times(selectedDate.getTime() - new Date().getTime()).div(maxTimeStamp),
    [selected, selectedDate, isPermanent],
  )

  const hasVotingPowerIncrease = useMemo(
    () => extendVotingPower.gt(selected.voting_amount),
    [extendVotingPower, selected.voting_amount],
  )

  const errorMsg = useMemo(() => {
    if (!amount || amount === '0' || isInvalidAmount(amount)) {
      return t('Invalid Amount')
    }
    if (!protocolToken || protocolToken.balance.lt(amount)) {
      return t('Insufficient Balance')
    }
    return null
  }, [amount, protocolToken, t])

  useEffect(() => {
    if (periodLevel < 0) return

    try {
      if (selected.expire <= 0) {
        setSelectedDate(maxDate)
        return
      }

      const timestamp = timeStamps[periodLevel] || 0
      const currentTime = new Date().getTime()

      // Always add timestamp to current time, like in V1
      let period = currentTime + timestamp

      // Validate the calculated period
      if (!Number.isFinite(period) || period <= 0) {
        period = currentTime
      }

      period = Math.min(Math.floor(period / week) * week, maxDate.getTime())
      const newDate = new Date(period)

      // Verify the date is valid before setting
      if (newDate.toString() !== 'Invalid Date') {
        setSelectedDate(newDate)
      }
    } catch (error) {
      console.error('Error calculating period date:', error)
      setSelectedDate(minDate)
    }
  }, [periodLevel, selected, minDate])

  // Set initial state based on whether NFT is max locked
  useEffect(() => {
    if (selected.expire <= 0) {
      setIsExtend(false)
    }
  }, [selected])

  return (
    <>
      <ModalBody>
        <Selection data={lockSelections} isFull />
        {isExtend ? (
          <div className='flex flex-col gap-5'>
            <div className='flex flex-col gap-2'>
              <TextHeading>{t('Extend Lock Until')}</TextHeading>

              <DateInput
                selectedDate={selectedDate}
                minDate={minDate}
                maxDate={maxDate}
                onChange={date => {
                  if (date.getTime() === selectedDate.getTime()) {
                    return
                  }

                  const newDate = new Date(Math.floor(date.getTime() / week) * week)
                  const potentialVotingPower = selected.amount
                    .times(newDate.getTime() - new Date().getTime())
                    .div(maxTimeStamp)

                  if (!potentialVotingPower.lt(selected.voting_amount)) {
                    setSelectedDate(newDate)
                    // If max date is selected, set period level to 2 years (last index)
                    if (newDate.getTime() === maxDate.getTime()) {
                      setPeriodLevel(PERIOD_TIMESTAMPS.TWO_YEARS)
                    } else {
                      setPeriodLevel(-1)
                    }
                    setShowVotingPowerWarning(false)
                  } else {
                    setShowVotingPowerWarning(true)
                  }
                }}
              />
              <Paragraph className='text-sm text-neutral-400'>{t('The date picker auto-selects an epoch')}</Paragraph>

              {showVotingPowerWarning && (
                <div className='bg-warning-500/10 flex w-full items-center gap-2 rounded-lg py-2'>
                  <Info className='w-full'>
                    <InfoCircleWhite className='h-5 w-5 shrink-0' />
                    <Paragraph className='text-warning-500 text-sm'>
                      {t('Lock duration can only be extended')}
                    </Paragraph>
                  </Info>
                </div>
              )}

              <div className='grid w-full grid-cols-2 gap-2 sm:grid-cols-4'>
                {periodLevels.map((level, idx) => (
                  <button
                    type='button'
                    key={level.label}
                    className={cn(
                      'rounded-lg px-2 py-2 sm:px-4',
                      'transition-all duration-150',
                      'bg-neutral-800 hover:bg-neutral-700',
                      'overflow-hidden text-ellipsis whitespace-nowrap text-sm',
                      periodLevel === idx ? 'bg-neutral-700 text-neutral-50' : 'text-neutral-400',
                    )}
                    onClick={() => {
                      const timestamp = timeStamps[idx] || 0
                      const currentTime = new Date().getTime()
                      const period = Math.min(currentTime + timestamp, maxDate.getTime())
                      const date = new Date(Math.floor(period / week) * week)
                      const potentialVotingPower = selected.amount
                        .times(date.getTime() - new Date().getTime())
                        .div(maxTimeStamp)

                      if (!potentialVotingPower.lt(selected.voting_amount)) {
                        setPeriodLevel(idx)
                        setShowVotingPowerWarning(false)
                      } else {
                        setShowVotingPowerWarning(true)
                      }
                    }}
                  >
                    {level.label}
                  </button>
                ))}
              </div>

              <Toggle
                className='pt-4'
                toggleId='max-lock'
                checked={isPermanent}
                onChange={() => {
                  setIsPermanent(!isPermanent)
                  if (!isPermanent) {
                    // When enabling max lock, set to max duration (2 years)
                    setSelectedDate(maxDate)
                    setPeriodLevel(-1) // Reset period selection
                    setShowVotingPowerWarning(false)
                  }
                }}
                label={t('Max lock this {{symbol}} automatically every epoch', { symbol: currentProject.veNft.symbol })}
              />
            </div>

            {hasVotingPowerIncrease && (
              <div className='flex items-center justify-between rounded-lg bg-neutral-800 p-4'>
                <Paragraph>{t('New Voting Power')}</Paragraph>
                <div className='flex items-center gap-2'>
                  <TextHeading>{formatAmount(extendVotingPower)}</TextHeading>
                  <span className='text-sm text-success-600'>
                    (+{formatAmount(extendVotingPower.minus(selected.voting_amount))})
                  </span>
                </div>
              </div>
            )}

            <PrimaryButton
              className='w-full'
              disabled={extendPending || !hasVotingPowerIncrease}
              onClick={() => {
                if (selectedDate.getTime() / 1000 === selected.lockedEnd) {
                  warnToast('Can only increase lock duration')
                  return
                }
                extendLock(
                  {
                    tokenId: selected.id,
                    selectedDate,
                    isPermanent,
                  },
                  {
                    onSuccess: () => {
                      setSelectedDate(minDate)
                    },
                  },
                )
              }}
            >
              {isPermanent ? t('Max Lock') : t('Extend Duration')}
            </PrimaryButton>
          </div>
        ) : (
          <div className='flex flex-col gap-5'>
            <BalanceInput
              title={t('Amount')}
              asset={protocolToken}
              amount={amount}
              onAmountChange={setAmount}
              autoFocus
            />
            <PrimaryButton
              className='w-full'
              disabled={increasePending || !amount || amount === '0'}
              onClick={() => {
                if (errorMsg) {
                  warnToast(errorMsg, 'warn')
                  return
                }
                increaseLock(
                  {
                    tokenId: selected.id,
                    amount,
                  },
                  {
                    onSuccess: () => {
                      setAmount('')
                      setSelectedDate(minDate)
                    },
                  },
                )
              }}
            >
              {t('Increase Amount')}
            </PrimaryButton>
            {selected.isPermanent && (
              <OutlinedButton
                className='w-full'
                disabled={unlockPending}
                onClick={() => {
                  unlockPermanent({ veNFT: selected })
                }}
              >
                {t('Unlock Permanent')}
              </OutlinedButton>
            )}
          </div>
        )}
      </ModalBody>
    </>
  )
}
