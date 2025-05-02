import BigNumber from 'bignumber.js'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import { Info } from '@/components/alert'
import Modal from '@/components/modal'
import { Paragraph } from '@/components/typography'
import { CHAIN_CLAIM_GAS } from '@/config/chains'
import { useClaimGasSettings } from '@/stateV1/settings/hooks'

interface ClaimSettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

const CLAIM_SETTINGS = {
  EXTREME: {
    key: 'EXTREME',
    multiplier: '0.33333', // divide by 3
    label: 'Extreme',
    description: 'Most Reliable',
  },
  AGGRESSIVE: {
    key: 'AGGRESSIVE',
    multiplier: '0.66667', // divide by 1.5
    label: 'Aggressive',
    description: 'More Reliable',
  },
  DEFAULT: {
    key: 'DEFAULT',
    multiplier: '1',
    label: 'Default',
    description: 'Recommended',
  },
  RELAXED: {
    key: 'RELAXED',
    multiplier: '1.5', // multiply by 1.5
    label: 'Relaxed',
    description: 'Fewer Transactions',
  },
} as const

export default function ClaimSettingsModal({ isOpen, onClose }: ClaimSettingsModalProps) {
  const { t } = useTranslation()
  const chainId = useChainId()
  const { claimGas, updateClaimGas } = useClaimGasSettings()

  const calculateGasForSetting = (multiplier: string) => {
    const baseGas = new BigNumber(CHAIN_CLAIM_GAS[chainId].toString())
    const result = baseGas.multipliedBy(multiplier)

    return result
  }

  const getCurrentSetting = () => {
    const currentGas = new BigNumber(claimGas)

    for (const setting of Object.values(CLAIM_SETTINGS)) {
      const calculatedGas = calculateGasForSetting(setting.multiplier)

      if (currentGas.isEqualTo(calculatedGas)) {
        return t(setting.label)
      }
    }
    return t('Default')
  }

  const getDescription = () => {
    const currentGas = new BigNumber(claimGas)

    if (currentGas.isEqualTo(calculateGasForSetting(CLAIM_SETTINGS.EXTREME.multiplier))) {
      return t(
        'Using very small batches. This requires the most transactions but is the most reliable. Try this if you are having trouble claiming your rewards.',
      )
    }
    if (currentGas.isEqualTo(calculateGasForSetting(CLAIM_SETTINGS.AGGRESSIVE.multiplier))) {
      return t('Using smaller batches. This requires more transactions but is less likely to fail.')
    }
    if (currentGas.isEqualTo(calculateGasForSetting(CLAIM_SETTINGS.DEFAULT.multiplier))) {
      return t('Using default batch sizes. A balanced approach between transaction count and reliability.')
    }
    if (currentGas.isEqualTo(calculateGasForSetting(CLAIM_SETTINGS.RELAXED.multiplier))) {
      return t('Using larger batches. This will require fewer transactions but has a higher chance of failing.')
    }
    return t('Select how to batch your claims. Smaller batches are more reliable but require more transactions.')
  }

  return (
    <Modal
      isOpen={isOpen}
      closeModal={onClose}
      onClose={onClose}
      title='Claim Settings'
      zIndex={50}
      isIntl={false}
      background='bg-white'
      showIconX
      showHeadModal
    >
      <div className='flex flex-col gap-2 p-4 px-4 py-2'>
        <Info className=' flex flex-col gap-2 rounded-lg p-3'>
          <Paragraph className='text-sm'>
            {t(
              'If your claim transaction fails, try using a more aggressive strategy. This will split your claims into smaller batches, requiring more transactions but increasing the likelihood of success.',
            )}
          </Paragraph>
        </Info>

        <div className='flex flex-col gap-2'>
          <h3 className='text-lg font-medium'>
            {t('Current Setting: ')} {getCurrentSetting()}
          </h3>
          <Paragraph className='h-[70px] text-sm'>{getDescription()}</Paragraph>
        </div>

        <div className='flex flex-col gap-3'>
          {Object.values(CLAIM_SETTINGS)
            .reverse()
            .map(setting => (
              <button
                type='button'
                key={setting.key}
                className={`rounded-lg border p-3 ${
                  new BigNumber(claimGas).isEqualTo(calculateGasForSetting(setting.multiplier))
                    ? 'border-primary-600 bg-primary-100 bg-opacity-10'
                    : 'border-gray-200'
                }`}
                onClick={() => updateClaimGas(calculateGasForSetting(setting.multiplier).toString())}
              >
                <div className='flex items-center justify-between'>
                  <span className='font-medium'>{t(setting.label)}</span>
                  <span className='text-sm text-neutral-500'>{t(setting.description)}</span>
                </div>
              </button>
            ))}
        </div>
      </div>
    </Modal>
  )
}
