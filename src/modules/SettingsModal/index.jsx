import { PRICE_PROTECTION_SETTINGS } from '@orbs-network/twap-ui'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import { TextIconButton } from '@/components/buttons/IconButton'
import Input from '@/components/input'
import Modal, { ModalBody } from '@/components/modal'
import Selection from '@/components/selection'
import Toggle from '@/components/toggle'
import CustomTooltip from '@/components/tooltip'
import { FeatureFlag, isFeatureEnabled } from '@/config'
import { useChartSettings, useSettings } from '@/stateV1/settings/hooks'
import { InfoIcon, SettingsIcon } from '@/svgs'

import { RouteAggregators } from './RouteAggregators'

const slipageTolerance = [0.1, 0.5, 1]

function TxnSettings({ isTwap = false }) {
  const [popup, setPopup] = useState(false)
  const [slippageInput, setSlippageInput] = useState('')
  const { slippage, deadline, updateSlippage, updateDeadline } = useSettings()
  const { showChart, toggleChartDisplay } = useChartSettings()
  const chainId = useChainId()
  const showChartSettingFlag = isFeatureEnabled(chainId, FeatureFlag.SwapChart)
  const { t } = useTranslation()

  // Initialize slippageInput with current slippage value
  useEffect(() => {
    setSlippageInput(slippage.toString())
  }, [slippage])

  const selections = useMemo(
    () =>
      slipageTolerance.map(ele => ({
        label: ele,
        active: slippage === Number(ele),
        onClickHandler: () => {
          updateSlippage(Number(ele))
          setSlippageInput(ele.toString())
        },
      })),
    [slippage, updateSlippage, setSlippageInput],
  )

  return (
    <>
      <TextIconButton
        Icon={SettingsIcon}
        onClick={() => {
          setPopup(true)
        }}
      />
      <Modal
        isOpen={popup}
        closeModal={() => {
          // Ensure slippage is not 0% when closing modal
          if (slippageInput === '' || slippageInput === '0' || slippage === 0) {
            updateSlippage(0.1)
          }
          setPopup(false)
        }}
        width={480}
        title='Transaction Settings'
      >
        <ModalBody>
          {isTwap ? (
            <PriceProtection />
          ) : (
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
                        if (!isNaN(numValue)) {
                          updateSlippage(numValue)
                        }
                      }
                    }}
                    onBlur={() => {
                      if (slippageInput === '' || slippageInput === '0') {
                        updateSlippage(0.1)
                        setSlippageInput('0.1')
                      }
                    }}
                    suffix='%'
                  />
                </div>
              </div>

              <div className='flex flex-col items-start justify-start gap-3 self-stretch'>
                <p className='text-lg font-medium'>{t('Transaction Deadline')}</p>
                <Input
                  classNames={{
                    input: 'w-[120px] pr-[82px]',
                  }}
                  val={deadline}
                  onChange={e => updateDeadline(Number(e.target.value) || 0)}
                  suffix={t('minutes')}
                  max={50}
                />
              </div>

              {showChartSettingFlag && (
                <div className='flex flex-col items-start justify-start gap-3 self-stretch'>
                  <div className='flex w-full items-center justify-between'>
                    <p className='text-lg font-medium'>{t('Show Chart')}</p>
                    <Toggle checked={showChart} onChange={toggleChartDisplay} />
                  </div>
                </div>
              )}

              {/* Divider */}
              <div className='h-px w-full bg-neutral-700' />

              {/* Route Aggregators section */}
              <RouteAggregators />

              {/* <LiquidityHubSettings /> */}
            </div>
          )}
        </ModalBody>
      </Modal>
    </>
  )
}

function PriceProtection() {
  const { t } = useTranslation()
  const [priceProtectionInput, setPriceProtectionInput] = useState('')
  const { updatePriceProtection, priceProtection } = useSettings()

  const selections = useMemo(
    () =>
      [1, 3, 5].map(ele => ({
        label: ele,
        active: priceProtection === Number(ele),
        onClickHandler: () => {
          updatePriceProtection(Number(ele))
          setPriceProtectionInput(ele.toString())
        },
      })),
    [priceProtection, updatePriceProtection, setPriceProtectionInput],
  )

  useEffect(() => {
    setPriceProtectionInput(priceProtection.toString())
  }, [priceProtection])

  return (
    <div className='mb-[40px] flex w-full flex-col items-start justify-start gap-6'>
      <div className='flex w-full flex-col items-start justify-start gap-3'>
        <div className='flex items-center gap-2'>
          <p className='text-lg font-medium'>{t('Price Protection')}</p>
          <>
            <div data-tooltip-id='price-protection-tooltip'>
              <InfoIcon className='h-4 w-4 stroke-neutral-400' />
            </div>
            <CustomTooltip
              className='z-50 min-w-[136px] max-w-[350px] break-words !bg-neutral-500 shadow-xl after:!bg-neutral-500'
              id='price-protection-tooltip'
              place='right'
            >
              {t(PRICE_PROTECTION_SETTINGS)}
            </CustomTooltip>
          </>
        </div>
        <div className='inline-flex w-full justify-between'>
          <Selection data={selections} />
          <Input
            classNames={{
              input: 'w-[110px]',
            }}
            val={priceProtectionInput}
            onChange={e => {
              const { value } = e.target
              setPriceProtectionInput(value)
              if (value !== '') {
                const numValue = Number(value)
                if (!isNaN(numValue)) {
                  updatePriceProtection(numValue)
                }
              }
            }}
            onBlur={() => {
              if (priceProtectionInput === '' || priceProtectionInput === '0') {
                updatePriceProtection(3)
                setPriceProtectionInput('3')
              }
            }}
            suffix='%'
          />
        </div>
      </div>
    </div>
  )
}

export default TxnSettings
