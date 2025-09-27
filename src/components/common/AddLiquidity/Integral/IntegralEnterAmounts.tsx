import { useTranslation } from 'react-i18next'

import { useMintActionHandlers, useMintState } from '@/state/integral/pools/mintStore'
import { Field } from '@/stateV1/fusion/actions'

import { TokenAmountCard } from './TokenAmountCard'

export function IntegralEnterAmounts({ currencyA, currencyB, mintInfo }) {
  const { independentField, typedValue } = useMintState()
  const { onFieldAInput, onFieldBInput } = useMintActionHandlers(mintInfo.noLiquidity)
  const { t } = useTranslation()

  const formattedAmounts = {
    [independentField]: typedValue,
    [mintInfo.dependentField]: mintInfo.parsedAmounts[mintInfo.dependentField]?.toExact() ?? '',
  }

  return (
    <div className='flex flex-col gap-2'>
      <TokenAmountCard
        currency={currencyA}
        value={formattedAmounts[Field.CURRENCY_A]}
        handleInput={onFieldAInput}
        locked={mintInfo.depositADisabled}
        title={`${t('Asset')} 1`}
      />
      <TokenAmountCard
        currency={currencyB}
        value={formattedAmounts[Field.CURRENCY_B]}
        handleInput={onFieldBInput}
        locked={mintInfo.depositBDisabled}
        title={`${t('Asset')} 2`}
      />
    </div>
  )
}
