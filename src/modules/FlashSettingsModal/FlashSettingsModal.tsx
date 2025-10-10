'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { TextIconButton } from '@/components/buttons/IconButton'
import Input from '@/components/input'
import Modal, { ModalBody } from '@/components/modal'
import Selection from '@/components/selection'
import { SettingsIcon } from '@/svgs'

export const DEFAULT_FLASH_SLIPPAGE_PERCENT = 2
const slippagePresets = [0.5, 1, 2, 3]

interface FlashSettingsProps {
  slippage: number
  onSlippageChange: (slippage: number) => void
  className?: string
}

export function FlashSettings({ slippage, onSlippageChange, className = '' }: FlashSettingsProps) {
  const [popup, setPopup] = useState(false)
  const [slippageInput, setSlippageInput] = useState('')
  const { t } = useTranslation()

  // Initialize slippageInput with current slippage value
  useEffect(() => {
    setSlippageInput(slippage.toString())
  }, [slippage])

  const selections = useMemo(
    () =>
      slippagePresets.map(preset => ({
        label: preset,
        active: slippage === preset,
        onClickHandler: () => {
          onSlippageChange(preset)
          setSlippageInput(preset.toString())
        },
      })),
    [slippage, onSlippageChange],
  )

  const isHighSlippage = slippage > 5

  return (
    <>
      <TextIconButton
        Icon={SettingsIcon}
        onClick={() => {
          setPopup(true)
        }}
        className={className}
      />
      <Modal
        isOpen={popup}
        closeModal={() => {
          // Ensure slippage is not 0% when closing modal
          if (slippageInput === '' || slippageInput === '0' || slippage === 0) {
            onSlippageChange(DEFAULT_FLASH_SLIPPAGE_PERCENT)
          }
          setPopup(false)
        }}
        width={480}
        title='Flash Redemption Settings'
        zIndex={50}
        isIntl={false}
        background='bg-neutral-900'
      >
        <ModalBody className=''>
          <div className='flex w-full flex-col items-start justify-start gap-6'>
            <div className='flex w-full flex-col items-start justify-start gap-3'>
              <p className='text-lg font-medium'>{t('Slippage Tolerance')}</p>
              <div className='inline-flex w-full justify-between'>
                <Selection data={selections} />
                <Input
                  classNames={{
                    input: 'w-[110px]',
                  }}
                  val={slippageInput}
                  onChange={e => {
                    const { value } = e.target
                    setSlippageInput(value)
                    if (value !== '') {
                      const numValue = Number(value)
                      if (!isNaN(numValue) && numValue >= 0) {
                        onSlippageChange(numValue)
                      }
                    } else {
                      onSlippageChange(DEFAULT_FLASH_SLIPPAGE_PERCENT)
                    }
                  }}
                  suffix='%'
                />
              </div>
              {isHighSlippage && (
                <div className='w-full rounded-md bg-yellow-500/10 p-3'>
                  <p className='text-sm text-yellow-400'>
                    ⚠️ High slippage tolerance! Your transaction may be frontrun.
                  </p>
                </div>
              )}
            </div>

            <div className='w-full rounded-md bg-neutral-800 p-3'>
              <p className='text-xs text-neutral-400'>
                Slippage tolerance is the maximum price movement you're willing to accept. Flash redemptions involve
                multiple on-chain operations, so some slippage is normal.
              </p>
            </div>
          </div>
        </ModalBody>
      </Modal>
    </>
  )
}
