import { useTranslation } from 'react-i18next'

import { maxAmountSpend } from '@/lib/fusion'
import { useMintActionHandlers, useMintState } from '@/state/integral/pools/mintStore'
import { Field } from '@/stateV1/fusion/actions'

import { TokenAmountCard } from './TokenAmountCard'

export function IntegralEnterAmounts({ currencyA, currencyB, mintInfo }) {
  const { independentField, typedValue } = useMintState()
  const { onFieldAInput, onFieldBInput } = useMintActionHandlers(mintInfo.noLiquidity)
  const { t } = useTranslation()

  // get formatted amounts
  const formattedAmounts = {
    [independentField]: typedValue,
    [mintInfo.dependentField]: mintInfo.parsedAmounts[mintInfo.dependentField]?.toExact() ?? '',
  }

  // get the max amounts user can add
  const maxAmounts = [Field.CURRENCY_A, Field.CURRENCY_B].reduce(
    (accumulator, field) => ({
      ...accumulator,
      [field]: maxAmountSpend(mintInfo.currencyBalances[field]),
    }),
    {},
  )

  return (
    <div className='flex flex-col gap-2'>
      <TokenAmountCard
        currency={currencyA}
        value={formattedAmounts[Field.CURRENCY_A]}
        handleInput={onFieldAInput}
        maxAmount={maxAmounts[Field.CURRENCY_A]}
        locked={mintInfo.depositADisabled}
        title={`${t('Asset')} 1`}
      />
      <TokenAmountCard
        currency={currencyB}
        value={formattedAmounts[Field.CURRENCY_B]}
        handleInput={onFieldBInput}
        maxAmount={maxAmounts[Field.CURRENCY_B]}
        locked={mintInfo.depositBDisabled}
        title={`${t('Asset')} 2`}
      />
    </div>
  )
}
