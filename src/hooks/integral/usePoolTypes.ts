import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import { FeatureFlag, isFeatureEnabled } from '@/config'
import { PAIR_TYPES } from '@/constant'

interface UsePoolTypesProps {
  pairType: string
  setPairType: (pairType: string) => void
}

export const usePoolTypes = ({ pairType, setPairType }: UsePoolTypesProps) => {
  const { t } = useTranslation()
  const chainId = useChainId()
  const isManualStrategyEnabled = isFeatureEnabled(chainId, FeatureFlag.ManualStrategy)
  const isConcentratedLiquidityEnabled = isFeatureEnabled(chainId, FeatureFlag.ConcentratedLiquidity)
  const isAlgebraEnabled = isFeatureEnabled(chainId, FeatureFlag.AlgebraIntegral)

  return useMemo(() => {
    const selections = []

    if (isConcentratedLiquidityEnabled) {
      selections.push({
        key: PAIR_TYPES.LSD,
        title: t('Concentrated Liquidity'),
        description: t('Conc Desc'),
        active: pairType === PAIR_TYPES.LSD,
        onClickHandler: () => setPairType(PAIR_TYPES.LSD),
      })
    }

    if (isAlgebraEnabled) {
      selections.push({
        key: PAIR_TYPES.ALGEBRA,
        title: t('Algebra Concentrated Liquidity'),
        description: t('Algebra Conc Desc'),
        active: pairType === PAIR_TYPES.ALGEBRA,
        onClickHandler: () => setPairType(PAIR_TYPES.ALGEBRA),
      })
    }

    if (isManualStrategyEnabled) {
      selections.push({
        key: PAIR_TYPES.STABLE,
        title: t('Stable'),
        description: t('Stable Desc'),
        active: pairType === PAIR_TYPES.STABLE,
        onClickHandler: () => setPairType(PAIR_TYPES.STABLE),
      })
      selections.push({
        key: PAIR_TYPES.CLASSIC,
        title: t('Classic'),
        description: t('Classic Desc'),
        active: pairType === PAIR_TYPES.CLASSIC,
        onClickHandler: () => setPairType(PAIR_TYPES.CLASSIC),
      })
    }

    return selections
  }, [pairType, setPairType, t, isManualStrategyEnabled, isConcentratedLiquidityEnabled, isAlgebraEnabled])
}
