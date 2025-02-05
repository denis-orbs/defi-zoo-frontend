'use client'

import { useTranslations } from 'next-intl'
import React, { useEffect, useMemo, useState } from 'react'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import BalanceInput from '@/components/input/BalanceInput'
import DateInput from '@/components/input/DateInput'
import { ModalBody, ModalFooter } from '@/components/modal'
import Selection from '@/components/selection'
import Tabs from '@/components/tabs'
import { Paragraph, TextHeading } from '@/components/typography'
import { PERIOD_LEVELS } from '@/constant'
import { warnToast } from '@/lib/notify'
import { formatAmount, isInvalidAmount } from '@/lib/utils'
import { useExtendVeNFTLock, useIncreaseVeNFTAmount, useUnlockPermanentVeNFT } from '@/state/veNFT/hooks'

const week = 86400 * 7 * 1000
const minTimeStamp = 86400 * 14 * 1000
const maxTimeStamp = 86400 * 730 * 1000
const maxTimes = Math.floor((new Date().getTime() + maxTimeStamp) / week) * week
const maxDate = new Date(maxTimes)

const timeStamps = [minTimeStamp, 3600 * 24 * (30 * 6) * 1000, 3600 * 24 * 364 * 1000, maxTimeStamp]

export default function LockManage({ selected, protocolToken }) {
  const [isExtend, setIsExtend] = useState(true)
  const [amount, setAmount] = useState('')
  const [periodLevel, setPeriodLevel] = useState(3)
  const [isPermanent] = useState(false)

  const { mutateAsync: extendLock, isPending: extendPending } = useExtendVeNFTLock()
  const { mutateAsync: increaseLock, isPending: increasePending } = useIncreaseVeNFTAmount()
  const { mutateAsync: unlockPermanent, isPending: unlockPending } = useUnlockPermanentVeNFT()
  const t = useTranslations()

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

  const periods = useMemo(
    () =>
      PERIOD_LEVELS.map((level, idx) => {
        const timestamp = timeStamps[idx] || 0
        const currentTime = new Date().getTime()
        const period = Math.min(currentTime + timestamp, maxDate.getTime())
        const date = new Date(Math.floor(period / week) * week)

        // Calculate what the voting power would be for this period
        const potentialVotingPower = selected.amount.times(date.getTime() - new Date().getTime()).div(maxTimeStamp)

        // Disable if:
        // 1. Date is invalid OR
        // 2. New voting power would be less than current voting power
        const isDisabled = date > maxDate || date < minDate || potentialVotingPower.lt(selected.voting_amount)

        return {
          label: level.label,
          active: periodLevel === idx,
          onClickHandler: () => !isDisabled && setPeriodLevel(idx),
          disabled: isDisabled,
        }
      }),
    [periodLevel, setPeriodLevel, minDate, selected],
  )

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
          label: 'Increase',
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
        label: 'Extend',
        active: isExtend,
        onClickHandler: () => {
          setIsExtend(true)
        },
      },
      {
        label: 'Increase',
        active: !isExtend,
        onClickHandler: () => {
          setIsExtend(false)
        },
      },
    ]
  }, [isExtend, selected])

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
    if (isInvalidAmount(amount)) {
      return 'Invalid Amount'
    }
    if (!protocolToken || protocolToken.balance.lt(amount)) {
      return 'Insufficient Balance'
    }
    return null
  }, [amount, protocolToken])

  const maxPossibleVotingPower = useMemo(
    () =>
      // For max lock, voting power equals the amount (1:1)
      selected.amount,
    [selected.amount],
  )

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
              <div className='flex flex-col items-start justify-between gap-1 lg:flex-row lg:items-center'>
                <p className='font-medium text-white'>{t('Lock Until')}</p>
                <Tabs data={periods} />
              </div>

              <DateInput
                selectedDate={selectedDate}
                minDate={minDate}
                maxDate={maxDate}
                onChange={date => {
                  if (periodLevel >= 0) {
                    setPeriodLevel(-1)
                  }
                  if (date.getTime() === selectedDate.getTime()) {
                    return
                  }

                  // Calculate potential voting power for the selected date
                  const newDate = new Date(Math.floor(date.getTime() / week) * week)
                  const potentialVotingPower = selected.amount
                    .times(newDate.getTime() - new Date().getTime())
                    .div(maxTimeStamp)

                  // Only allow the date change if it doesn't decrease voting power
                  if (!potentialVotingPower.lt(selected.voting_amount)) {
                    setSelectedDate(newDate)
                  }
                }}
              />
            </div>
            {hasVotingPowerIncrease && (
              <div className='flex flex-col gap-2'>
                <div className='flex items-center justify-between'>
                  <Paragraph>{t(`New ve${protocolToken?.symbol} Voting Power`)}</Paragraph>
                  <div>
                    <TextHeading>{formatAmount(extendVotingPower)}&nbsp;</TextHeading>
                    <span className='font-medium text-success-600'>
                      {`(+${
                        selected.voting_amount.isZero()
                          ? '0.00'
                          : extendVotingPower
                              .minus(selected.voting_amount)
                              .div(selected.voting_amount)
                              .times(100)
                              .toFixed(1)
                      }%)`}
                    </span>
                  </div>
                </div>
                <div className='flex items-center justify-between'>
                  <Paragraph>{t('Max Lock Voting Power')}</Paragraph>
                  <div>
                    <TextHeading>{formatAmount(maxPossibleVotingPower)}&nbsp;</TextHeading>
                    <span className='font-medium text-success-600'>
                      {`(+${
                        selected.voting_amount.isZero()
                          ? '0.00'
                          : maxPossibleVotingPower
                              .minus(selected.voting_amount)
                              .div(selected.voting_amount)
                              .times(100)
                              .toFixed(1)
                      }%)`}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <SecondaryButton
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
                    isPermanent: false,
                  },
                  {
                    onSuccess: () => {
                      setSelectedDate(minDate)
                    },
                  },
                )
              }}
            >
              {t('Extend Duration')}
            </SecondaryButton>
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
              disabled={increasePending}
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
              <SecondaryButton
                className='w-full'
                disabled={unlockPending}
                onClick={() => {
                  unlockPermanent({ veNFT: selected })
                }}
              >
                {t('Unlock Permanent')}
              </SecondaryButton>
            )}
          </div>
        )}
      </ModalBody>
      <ModalFooter className='flex flex-col-reverse gap-4 lg:flex-row'>
        {isExtend ? (
          <>
            {selected.expire > 0 && (
              <SecondaryButton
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
                      isPermanent: true,
                    },
                    {
                      onSuccess: () => {
                        setSelectedDate(minDate)
                      },
                    },
                  )
                }}
              >
                {t('Max Lock')}
              </SecondaryButton>
            )}
          </>
        ) : null}
      </ModalFooter>
    </>
  )
}
