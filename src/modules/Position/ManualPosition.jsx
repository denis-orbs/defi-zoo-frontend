import BigNumber from 'bignumber.js'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { GreenBadge, PrimaryBadge, YellowBadge } from '@/components/badges/Badge'
import Box from '@/components/box'
import { EmphasisButton, OutlinedButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading, TextSubHeading } from '@/components/typography'
import { useCurrency, useToken } from '@/hooks/fusion/Tokens'
import { useFusion } from '@/hooks/fusion/useFusions'
import usePrevious from '@/hooks/usePrevious'
import { unwrappedToken } from '@/lib/fusion'
import { formatTickPrice } from '@/lib/fusion/formatTickPrice'
import { nearestUsableTick, Position, TICK_SPACING, TickMath } from '@/lib/fusion-sdk'
import { CurrencyAmount } from '@/lib/sdk'
import { formatAmount, fromWei, unwrappedSymbol } from '@/lib/utils'
import { useAlgebraBurn } from '@/state/algebra/hooks'
import { Bound } from '@/stateV1/fusion/actions'
import { InfoIcon } from '@/svgs'

import AddManualModal from './AddManualModal'
import ClaimModal from './ClaimModal'
import RemoveManualModal from './RemoveManualModal'

export default function ManualPosition({ pool }) {
  const [claimPopup, setClaimPopup] = useState(false)
  const [addPopup, setAddPopup] = useState(false)
  const [removePopup, setRemovePopup] = useState(false)
  const { asset0, asset1, liquidity, tickLower, tickUpper, tokenId, fees } = pool
  const { t } = useTranslation()
  const { mutateAsync: onAlgebraBurn, isPending: pendingBurn } = useAlgebraBurn()
  const currency0 = useCurrency(asset0?.address)
  const currency1 = useCurrency(asset1?.address)
  const [fusionState, fusion] = useFusion(currency0, currency1)
  const tickAtLimit = useMemo(
    () => ({
      [Bound.LOWER]: tickLower ? tickLower === nearestUsableTick(TickMath.MIN_TICK, TICK_SPACING) : undefined,
      [Bound.UPPER]: tickUpper ? tickUpper === nearestUsableTick(TickMath.MAX_TICK, TICK_SPACING) : undefined,
    }),
    [tickLower, tickUpper],
  )
  const [prevFusionState, prevFusion] = usePrevious([fusionState, fusion]) || []
  const [, _fusion] = useMemo(() => {
    if (!fusion && prevFusion && prevFusionState) {
      return [prevFusionState, prevFusion]
    }
    return [fusionState, fusion]
  }, [fusion, fusionState, prevFusion, prevFusionState])

  const position = useMemo(() => {
    if (_fusion && tickLower !== null && tickUpper && liquidity) {
      try {
        return new Position({
          pool: _fusion,
          liquidity: new BigNumber(liquidity).toString(10),
          tickLower: Number(tickLower),
          tickUpper: Number(tickUpper),
        })
      } catch (error) {
        console.error('Failed to create position:', error)
        return undefined
      }
    }
    return undefined
  }, [liquidity, _fusion, tickLower, tickUpper])

  const amount0 = useMemo(() => (position ? position.amount0.toExact() : 0), [position])
  const amount1 = useMemo(() => (position ? position.amount1.toExact() : 0), [position])

  const amount0InUsd = useMemo(() => amount0 * (asset0?.price || 0), [amount0, asset0])
  const amount1InUsd = useMemo(() => amount1 * (asset1?.price || 0), [amount1, asset1])

  const token0 = useToken(asset0?.address)
  const token1 = useToken(asset1?.address)

  const feeValue0 = useMemo(
    () => CurrencyAmount.fromRawAmount(unwrappedToken(token0), fees?.amount0?.toString() ?? '0'),
    [token0, fees],
  )
  const feeValue1 = useMemo(
    () => CurrencyAmount.fromRawAmount(unwrappedToken(token1), fees?.amount1?.toString() ?? '0'),
    [token1, fees],
  )

  const feesInUsd = useMemo(
    () =>
      fromWei(fees?.amount0 ?? 0, asset0?.decimals ?? 18)
        .times(asset0?.price ?? 0)
        .plus(fromWei(fees?.amount1 ?? 0, asset1?.decimals ?? 18).times(asset1?.price ?? 0)),
    [fees, asset0, asset1],
  )

  const fiatValueOfLiquidity = useMemo(() => amount0InUsd + amount1InUsd, [amount0InUsd, amount1InUsd])

  const firstPercent = useMemo(
    () => ((amount0InUsd / (amount0InUsd + amount1InUsd)) * 100).toFixed(2),
    [amount0InUsd, amount1InUsd],
  )

  const outOfRange = _fusion ? _fusion.tickCurrent < tickLower || _fusion.tickCurrent >= tickUpper : false

  return (
    <Box className='flex flex-col gap-4'>
      <div className='flex items-start justify-between'>
        <div className='flex items-center gap-3'>
          <IconGroup
            className='-space-x-2'
            classNames={{ image: 'w-8 h-8 outline-2' }}
            logo1={asset0.logoURI}
            logo2={asset1.logoURI}
          />
          <div className='flex flex-col'>
            <TextHeading>
              {unwrappedSymbol(asset0)}/{unwrappedSymbol(asset1)}
            </TextHeading>
            <Paragraph className='text-xs'>
              #{pool.tokenId} / {(_fusion?.fee || 0) / 10000}% {t('Fee')}
            </Paragraph>
          </div>
        </div>
        {!Number(liquidity) ? (
          <YellowBadge>{t('Closed')}</YellowBadge>
        ) : outOfRange ? (
          <PrimaryBadge>{t('Out of Range')}</PrimaryBadge>
        ) : (
          <GreenBadge>{t('In Range')}</GreenBadge>
        )}
      </div>
      <div className='flex flex-col gap-3'>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>{t('Deposit Value in USD')}</Paragraph>
          <TextHeading>${formatAmount(fiatValueOfLiquidity, true)}</TextHeading>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>
            {unwrappedSymbol(asset0)} {t('Deposit')}
          </Paragraph>
          <div className='flex gap-1'>
            <TextHeading>{`${formatAmount(amount0, true)}`}</TextHeading>
            {Number(liquidity) > 0 && <TextSubHeading>{`(${formatAmount(firstPercent)}%)`}</TextSubHeading>}
          </div>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>
            {unwrappedSymbol(asset1)} {t('Deposit')}
          </Paragraph>
          <div className='flex gap-1'>
            <TextHeading>{`${formatAmount(amount1, true)}`}</TextHeading>
            {Number(liquidity) > 0 && <TextSubHeading>({formatAmount(100 - firstPercent)}%)</TextSubHeading>}
          </div>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>{t('Claimable Fees')}</Paragraph>
          <div className='flex items-center gap-1'>
            <TextHeading>${formatAmount(feesInUsd)}</TextHeading>
            {feesInUsd.gt(0) && <InfoIcon className='h-4 w-4 stroke-neutral-400' data-tooltip-id={`net-${tokenId}`} />}
            <CustomTooltip id={`net-${tokenId}`}>
              <p>{`${formatAmount(fromWei(fees?.amount0 ?? 0, asset0.decimals))} ${unwrappedSymbol(asset0)}`}</p>
              <p>{`${formatAmount(fromWei(fees?.amount1 ?? 0, asset1.decimals))} ${unwrappedSymbol(asset1)}`}</p>
            </CustomTooltip>
          </div>
        </div>
        <Paragraph className='text-sm'>{t('Price Range')}</Paragraph>
        <div className='grid grid-cols-2 gap-4'>
          <div className='flex flex-col items-center gap-1.5 rounded-xl border border-neutral-700 px-3 py-2'>
            <TextSubHeading className='text-xs'>{t('Min Price')}</TextSubHeading>
            <TextHeading>{formatTickPrice(position?.token0PriceLower, tickAtLimit, Bound.LOWER)}</TextHeading>
            <Paragraph className='text-[10px]'>
              {t('[symbolA] per [symbolB]', {
                symbolA: unwrappedSymbol(asset1),
                symbolB: unwrappedSymbol(asset0),
              })}
            </Paragraph>
          </div>
          <div className='flex flex-col items-center gap-1.5 rounded-xl border border-neutral-700 px-3 py-2'>
            <TextSubHeading className='text-xs'>{t('Max Price')}</TextSubHeading>
            <TextHeading>{formatTickPrice(position?.token0PriceUpper, tickAtLimit, Bound.UPPER)}</TextHeading>
            <Paragraph className='text-[10px]'>
              {t('[symbolA] per [symbolB]', {
                symbolA: unwrappedSymbol(asset1),
                symbolB: unwrappedSymbol(asset0),
              })}
            </Paragraph>
          </div>
        </div>
        <div className='flex flex-col items-center gap-1.5 rounded-xl border border-neutral-700 px-3 py-2'>
          <TextSubHeading className='text-xs'>{t('Current Price')}</TextSubHeading>
          <TextHeading>{_fusion?.token0Price.toSignificant(6)}</TextHeading>
          <Paragraph className='text-[10px]'>
            {t('[symbolA] per [symbolB]', {
              symbolA: unwrappedSymbol(asset1),
              symbolB: unwrappedSymbol(asset0),
            })}
          </Paragraph>
        </div>
      </div>
      <div className='flex w-full gap-3'>
        <OutlinedButton className='w-full' disabled={!fees || feesInUsd.isZero()} onClick={() => setClaimPopup(true)}>
          {t('Claim')}
        </OutlinedButton>
        {Number(liquidity) > 0 ? (
          <OutlinedButton className='w-full' onClick={() => setRemovePopup(true)}>
            {t('Remove')}
          </OutlinedButton>
        ) : (
          <OutlinedButton
            className='w-full'
            disabled={pendingBurn}
            onClick={() => onAlgebraBurn({ tokenId: tokenId.toString() })}
          >
            {t('Burn')}
          </OutlinedButton>
        )}
        <EmphasisButton className='w-full' onClick={() => setAddPopup(true)}>
          {t('Add')}
        </EmphasisButton>
      </div>
      <ClaimModal
        popup={claimPopup}
        setPopup={setClaimPopup}
        pool={pool}
        feeValue0={feeValue0}
        feeValue1={feeValue1}
        outOfRange={outOfRange}
        fee={_fusion?.fee || 0}
      />
      <RemoveManualModal
        popup={removePopup}
        setPopup={setRemovePopup}
        pool={pool}
        position={position}
        feeValue0={feeValue0}
        feeValue1={feeValue1}
        outOfRange={outOfRange}
        fee={_fusion?.fee || 0}
      />
      <AddManualModal
        popup={addPopup}
        setPopup={setAddPopup}
        pool={pool}
        position={position}
        outOfRange={outOfRange}
        _fusion={_fusion}
        tickAtLimit={tickAtLimit}
      />
    </Box>
  )
}
