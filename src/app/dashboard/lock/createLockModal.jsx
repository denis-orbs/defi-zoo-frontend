/**
 * @i18n
 * Create New Lock
 * Amount
 * Lock Until
 * Voting Power
 * Creating...
 * Create New Max Lock
 * Create New Lock
 * Invalid Amount
 * Insufficient Balance
 * 2 weeks
 * 6 months
 * 1 year
 * 2 years
 */

'use client'

import dayjs from 'dayjs'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PrimaryButton } from '@/components/buttons/Button'
import BalanceInput from '@/components/input/BalanceInput'
import DateInput from '@/components/input/DateInput'
import Modal, { ModalBody, ModalFooter } from '@/components/modal'
import Toggle from '@/components/toggle'
import { Paragraph, TextHeading } from '@/components/typography'
import { PERIOD_TIMESTAMPS, usePeriodLevels } from '@/hooks/usePeriodLevels'
import { warnToast } from '@/lib/notify'
import { cn, formatAmount, isInvalidAmount } from '@/lib/utils'
import { useCreateVeNFTLock } from '@/state/veNFT'

const week = 86400 * 7 * 1000

const minTimeStamp = PERIOD_TIMESTAMPS.TWO_WEEKS
const maxTimeStamp = PERIOD_TIMESTAMPS.TWO_YEARS
const minDate = new Date(Math.floor((new Date().getTime() + minTimeStamp) / week) * week)
const maxDate = new Date(Math.floor((new Date().getTime() + maxTimeStamp) / week) * week)

export default function CreateLockModal({ popup, setPopup, protocolToken }) {
  const [selectedDate, setSelectedDate] = useState(maxDate)
  const [amount, setAmount] = useState('')
  const [periodLevel, setPeriodLevel] = useState(3)
  const [isPermanent, setIsPermanent] = useState(false)
  const { mutate: createLock, isPending: pending } = useCreateVeNFTLock()
  const { t } = useTranslation()
  const periodLevels = usePeriodLevels()

  const unlockTime = useMemo(() => dayjs(selectedDate).diff(dayjs(), 'second'), [selectedDate])

  const votingPower = useMemo(() => {
    if (amount && amount > 0) {
      return isPermanent ? formatAmount(amount) : formatAmount((amount * unlockTime) / (86400 * 365 * 2))
    }
    return '-'
  }, [amount, unlockTime, isPermanent])

  useEffect(() => {
    let timestamp = 0
    if (periodLevel < 0) return
    switch (periodLevel) {
      case 0:
        timestamp = PERIOD_TIMESTAMPS.TWO_WEEKS
        break
      case 1:
        timestamp = PERIOD_TIMESTAMPS.SIX_MONTHS
        break
      case 2:
        timestamp = PERIOD_TIMESTAMPS.ONE_YEAR
        break
      case 3:
        timestamp = PERIOD_TIMESTAMPS.TWO_YEARS
        break
      default:
        break
    }
    if (periodLevel !== 3) setIsPermanent(false)
    const date = new Date(Math.floor((new Date().getTime() + timestamp) / week) * week)
    setSelectedDate(date)
  }, [periodLevel])

  useEffect(() => {
    if (isPermanent) {
      setPeriodLevel(3)
    }
  }, [isPermanent])

  const errorMsg = useMemo(() => {
    if (isInvalidAmount(amount)) {
      return 'Invalid Amount'
    }
    if (!protocolToken || protocolToken.balance.lt(amount)) {
      return 'Insufficient Balance'
    }
    return null
  }, [amount, protocolToken])

  const onClear = useCallback(() => {
    setAmount('')
    setSelectedDate(maxDate)
    setPeriodLevel(3)
    setIsPermanent(false)
  }, [])

  return (
    <Modal
      isOpen={popup}
      title={t('Create New Lock')}
      closeModal={() => {
        setPopup(false)
      }}
      onAfterClose={onClear}
    >
      <ModalBody>
        <div className='flex flex-col gap-5'>
          <BalanceInput
            title={t('Amount')}
            asset={protocolToken}
            amount={amount}
            onAmountChange={setAmount}
            autoFocus
          />

          <div className='flex flex-col gap-2'>
            <TextHeading>{t('Lock Until')}</TextHeading>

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
                const newDate = new Date(Math.floor(date.getTime() / week) * week)
                setSelectedDate(newDate)
                if (newDate.getTime() === maxDate.getTime()) {
                  setPeriodLevel(periodLevels.length - 1)
                } else {
                  setPeriodLevel(-1)
                }
              }}
            />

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
                    setPeriodLevel(idx)
                    if (idx === periodLevels.length - 1) {
                      setSelectedDate(maxDate)
                    } else {
                      let timestamp = 0
                      switch (idx) {
                        case 0:
                          timestamp = PERIOD_TIMESTAMPS.TWO_WEEKS
                          break
                        case 1:
                          timestamp = PERIOD_TIMESTAMPS.SIX_MONTHS
                          break
                        case 2:
                          timestamp = PERIOD_TIMESTAMPS.ONE_YEAR
                          break
                        case 3:
                          timestamp = PERIOD_TIMESTAMPS.TWO_YEARS
                          break
                        default:
                          break
                      }
                      const date = new Date(Math.floor((new Date().getTime() + timestamp) / week) * week)
                      setSelectedDate(date)
                    }
                  }}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>

          <div className='flex items-center gap-2'>
            <Toggle
              checked={isPermanent}
              onChange={() => {
                setIsPermanent(!isPermanent)
                if (!isPermanent) {
                  setPeriodLevel(3)
                  setSelectedDate(maxDate)
                }
              }}
              id='permanent'
            />
            <Paragraph>{t(`Max lock this ${protocolToken?.symbol} automatically every epoch`)}</Paragraph>
          </div>

          <div className='flex items-center justify-between'>
            <Paragraph>{t('Voting Power')}</Paragraph>
            <TextHeading>{votingPower}</TextHeading>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <PrimaryButton
          className='w-full'
          disabled={pending || !amount || amount === '0' || isInvalidAmount(amount)}
          isLoading={pending}
          onClick={() => {
            if (errorMsg) {
              warnToast(errorMsg)
              return
            }
            createLock(
              {
                amount,
                selectedDate,
                isPermanent,
              },
              {
                onSuccess: () => {
                  onClear()
                },
              },
            )
          }}
        >
          {pending ? t('Creating...') : isPermanent ? t('Create New Max Lock') : t('Create New Lock')}
        </PrimaryButton>
      </ModalFooter>
    </Modal>
  )
}
