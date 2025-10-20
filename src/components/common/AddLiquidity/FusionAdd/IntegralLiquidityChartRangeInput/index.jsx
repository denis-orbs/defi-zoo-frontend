import './style.css'

import LiquidityChart from '@/components/addLiquidity/LiquidityChart'

/* eslint-disable unused-imports/no-unused-vars */
export default function IntegralLiquidityChartRangeInput({
  currencyA,
  currencyB,
  feeAmount,
  ticksAtLimit,
  pool,
  price,
  priceLower,
  priceUpper,
  onLeftRangeInput,
  onRightRangeInput,
  interactive,
  handleShow = true,
  isModal = false,
}) {
  return (
    <div className='flex min-h-[200px] w-full items-center justify-center'>
      <LiquidityChart
        currencyA={currencyA}
        currencyB={currencyB}
        pool={pool}
        currentPrice={price ? parseFloat(price) : undefined}
        priceLower={priceLower}
        priceUpper={priceUpper}
        isModal={isModal}
      />
    </div>
  )
}
