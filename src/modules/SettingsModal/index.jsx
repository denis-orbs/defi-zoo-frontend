import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import { TextIconButton } from '@/components/buttons/IconButton'
import Input from '@/components/input'
import Modal, { ModalBody } from '@/components/modal'
import Selection from '@/components/selection'
import Toggle from '@/components/toggle'
import { FeatureFlag, isFeatureEnabled } from '@/config'
import { useChartSettings, useInfiniteApprovals, useSettings } from '@/stateV1/settings/hooks'
import { SettingsIcon } from '@/svgs'

import { RouteAggregators } from './RouteAggregators'

const slipageTolerance = [0.1, 0.5, 1]

function TxnSettings() {
  const [popup, setPopup] = useState(false)
  const { slippage, deadline, updateSlippage, updateDeadline } = useSettings()
  const { showChart, toggleChartDisplay } = useChartSettings()
  const { infiniteApprovals, toggleInfiniteApprovalsSettings } = useInfiniteApprovals()
  const chainId = useChainId()
  const showChartSettingFlag = isFeatureEnabled(chainId, FeatureFlag.SwapChart)
  const t = useTranslations()

  const selections = useMemo(
    () =>
      slipageTolerance.map(ele => ({
        label: ele,
        active: slippage === Number(ele),
        onClickHandler: () => {
          updateSlippage(Number(ele))
        },
      })),
    [slippage, updateSlippage],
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
          setPopup(false)
        }}
        width={480}
        title='Transaction Settings'
      >
        <ModalBody>
          <div className='flex w-full flex-col items-start justify-start gap-6'>
            <div className='flex w-full flex-col items-start justify-start gap-3'>
              <p className='text-lg font-medium'>{t('Slippage Tolerance')}</p>
              <div className='inline-flex w-full justify-between'>
                <Selection data={selections} />
                <Input
                  classNames={{
                    input: 'w-[110px]',
                  }}
                  val={slippage}
                  onChange={e => updateSlippage(Number(e.target.value) || 0)}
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

            <div className='flex flex-col items-start justify-start gap-3 self-stretch'>
              <div className='flex w-full items-center justify-between'>
                <p className='text-lg font-medium'>{t('Infinite Approvals')}</p>
                <Toggle checked={infiniteApprovals} onChange={toggleInfiniteApprovalsSettings} />
              </div>
              <p className='text-sm text-neutral-300'>
                {t('Allow infinite token approvals for all swaps. This saves gas and time but has lower security.')}
              </p>
            </div>

            {/* Divider */}
            <div className='h-px w-full bg-neutral-700' />

            {/* Route Aggregators section */}
            <RouteAggregators />

            {/* <LiquidityHubSettings /> */}
          </div>
        </ModalBody>
      </Modal>
    </>
  )
}

export default TxnSettings
