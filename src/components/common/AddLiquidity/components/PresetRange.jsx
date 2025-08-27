import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import Selection from '@/components/selection'
import { TextHeading } from '@/components/typography'
import { useV3MintActionHandlers } from '@/stateV1/fusion/hooks'
import { Presets } from '@/stateV1/fusion/reducer'

export function PresetRanges({ mintInfo, isStablecoinPair, activePreset, handlePresetRangeSelection }) {
  // const [init, setInit] = useState(false)
  const { onChangePresetRange } = useV3MintActionHandlers(mintInfo.noLiquidity)
  const { t } = useTranslation()

  const PresetProfits = {
    VERY_LOW: 'VERY_LOW',
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
  }

  const ranges = useMemo(() => {
    if (isStablecoinPair) {
      return [
        {
          type: Presets.STABLE,
          title: t('Wide'),
          min: 0.984,
          max: 1.0206,
          risk: PresetProfits.VERY_LOW,
          profit: PresetProfits.VERY_LOW,
        },
        {
          type: Presets.STABLE,
          title: t('Narrow'),
          min: 0.99641,
          max: 1.01,
          risk: PresetProfits.VERY_LOW,
          profit: PresetProfits.LOW,
        },
        {
          type: Presets.STABLE,
          title: t('Tight'),
          min: 0.9941,
          max: 1.0024,
          risk: PresetProfits.MEDIUM,
          profit: PresetProfits.MEDIUM,
        },
      ]
    }

    return [
      {
        type: Presets.FULL,
        title: t('Full Range'),
        min: 0,
        max: Infinity,
        risk: PresetProfits.VERY_LOW,
        profit: PresetProfits.VERY_LOW,
      },
      {
        type: Presets.SAFE,
        title: t('Safe'),
        min: 0.8,
        max: 1.2,
        risk: PresetProfits.LOW,
        profit: PresetProfits.LOW,
      },
      {
        type: Presets.NORMAL,
        title: t('Common'),
        min: 0.9,
        max: 1.1,
        risk: PresetProfits.MEDIUM,
        profit: PresetProfits.MEDIUM,
      },
      {
        type: Presets.RISK,
        title: t('Expert'),
        min: 0.95,
        max: 1.05,
        risk: PresetProfits.HIGH,
        profit: PresetProfits.HIGH,
      },
    ]
  }, [isStablecoinPair, PresetProfits.HIGH, PresetProfits.LOW, PresetProfits.MEDIUM, PresetProfits.VERY_LOW, t])

  const rangeSelections = useMemo(
    () =>
      ranges.map(range => ({
        label: range.title,
        active: activePreset === range.type,
        onClickHandler: () => {
          if (activePreset === range.type) {
            handlePresetRangeSelection(null)
          } else {
            handlePresetRangeSelection(range)
          }
          onChangePresetRange(range)
        },
      })),
    [ranges, activePreset, handlePresetRangeSelection, onChangePresetRange],
  )

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex items-center justify-between'>
        <TextHeading>{t('Range Type')}</TextHeading>
      </div>
      <Selection data={rangeSelections} isFull />
    </div>
  )
}
