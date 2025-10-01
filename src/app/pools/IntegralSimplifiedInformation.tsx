'use client'

import { Address } from 'viem'

import TokenAmountRow from '@/app/pools/TokenAmountRow'
import CustomTooltip from '@/components/tooltip'
import { Paragraph } from '@/components/typography'
import { mergeRewards } from '@/lib/rewards'
import { formatAmount } from '@/lib/utils'
import { useFormattedIntegralPositions } from '@/state/integral/positions/hooks'
import { ExtraReward } from '@/state/pools/types'
import { InfoIcon } from '@/svgs'

export default function IntegralSimplifiedInformation({
  poolId,
  tokenId,
  typeInformation = 'liquidity',
  extraRewards,
}: {
  poolId: Address
  tokenId: number
  typeInformation?: 'liquidity' | 'rewards'
  extraRewards?: ExtraReward[]
}) {
  const formattedPositions = useFormattedIntegralPositions(poolId)
  const findPosition = formattedPositions.find(position => +position.id === tokenId)

  return (
    <>
      {typeInformation === 'liquidity' ? (
        <div className='flex items-center gap-1'>
          <Paragraph>${formatAmount(findPosition?.liquidityUSD || 0)}</Paragraph>
          <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`value-${tokenId}-${poolId}`} />
          <CustomTooltip id={`value-${tokenId}-${poolId}`}>
            <div className='flex flex-col gap-1'>
              <TokenAmountRow
                logoURI={findPosition?.pool?.token0?.logoURI}
                symbol={findPosition?.pool?.token0?.symbol}
                amount={findPosition?.uncheckedPosition?.amount0.toExact() || 0}
              />
              <TokenAmountRow
                logoURI={findPosition?.pool?.token1?.logoURI}
                symbol={findPosition?.pool?.token1?.symbol}
                amount={findPosition?.uncheckedPosition?.amount1.toExact() || 0}
              />
            </div>
          </CustomTooltip>
        </div>
      ) : (
        <div className='flex items-center gap-1'>
          <Paragraph>
            $
            {formatAmount(
              (Array.isArray(findPosition?.fees?.feesUSD)
                ? findPosition.fees.feesUSD.reduce((acc, curr) => acc + curr, 0)
                : 0) +
                (Array.isArray(extraRewards) ? extraRewards.reduce((acc, curr) => acc + (curr.amountUsd ?? 0), 0) : 0),
            )}
          </Paragraph>
          <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`rewards-${tokenId}-${poolId}`} />
          <CustomTooltip id={`rewards-${tokenId}-${poolId}`}>
            <div className='flex flex-col gap-1'>
              <TokenAmountRow
                logoURI={findPosition?.pool?.token0?.logoURI}
                symbol={findPosition?.pool?.token0?.symbol}
                amount={findPosition?.fees?.feesRaw[0].toExact() || 0}
              />
              <TokenAmountRow
                logoURI={findPosition?.pool?.token1?.logoURI}
                symbol={findPosition?.pool?.token1?.symbol}
                amount={findPosition?.fees?.feesRaw[1].toExact() || 0}
              />

              {mergeRewards(extraRewards).map(reward => (
                <div key={`extra-reward-${reward.tokenAddress}`} className='flex items-start justify-between gap-2'>
                  <TokenAmountRow
                    key={`extra-reward-${reward.tokenAddress}`}
                    logoURI={reward?.logoURI}
                    symbol={reward?.symbol}
                    amount={reward?.amount}
                  />
                </div>
              ))}
            </div>
          </CustomTooltip>
        </div>
      )}
    </>
  )
}
