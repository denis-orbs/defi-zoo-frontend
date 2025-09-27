'use client'

import { Address } from 'viem'

import NextImage from '@/components/image/NextImage'
import CustomTooltip from '@/components/tooltip'
import { Paragraph } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { useFormattedIntegralPositions } from '@/state/integral/positions/hooks'
import { InfoIcon } from '@/svgs'

export default function IntegralSimplifiedInformation({
  poolId,
  tokenId,
  typeInformation = 'liquidity',
}: {
  poolId: Address
  tokenId: number
  typeInformation?: 'liquidity' | 'rewards'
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
              <div className='flex items-start justify-between gap-2'>
                <div className='flex items-start justify-start gap-2'>
                  <NextImage
                    className='size-4 rounded-full'
                    src={findPosition?.pool?.token0?.logoURI}
                    alt={findPosition?.pool?.token0?.symbol}
                    width={16}
                    height={16}
                  />
                  <span>{formatAmount(findPosition?.uncheckedPosition?.amount0.toExact() || 0)}</span>
                </div>
                <Paragraph>{findPosition?.pool?.token0?.symbol}</Paragraph>
              </div>
              <div className='flex items-start justify-between gap-2'>
                <div className='flex items-start justify-start gap-2'>
                  <NextImage
                    className='size-4 rounded-full'
                    src={findPosition?.pool?.token1?.logoURI}
                    alt={findPosition?.pool?.token1?.symbol}
                    width={16}
                    height={16}
                  />
                  <span>{formatAmount(findPosition?.uncheckedPosition?.amount1.toExact() || 0)}</span>
                </div>
                <Paragraph>{findPosition?.pool?.token1?.symbol}</Paragraph>
              </div>
            </div>
          </CustomTooltip>
        </div>
      ) : (
        <div className='flex items-center gap-1'>
          <Paragraph>${formatAmount(findPosition?.fees?.feesUSD?.reduce((acc, curr) => acc + curr, 0) || 0)}</Paragraph>
          <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`rewards-${tokenId}-${poolId}`} />
          <CustomTooltip id={`rewards-${tokenId}-${poolId}`}>
            <div className='flex flex-col gap-1'>
              <div className='flex items-start justify-between gap-2'>
                <div className='flex items-start justify-start gap-2'>
                  <NextImage
                    className='size-4 rounded-full'
                    src={findPosition?.pool?.token0?.logoURI}
                    alt={findPosition?.pool?.token0?.symbol}
                    width={16}
                    height={16}
                  />
                  <span>{formatAmount(findPosition?.fees?.feesRaw[0].toExact() || 0)}</span>
                </div>
                <Paragraph>{findPosition?.pool?.token0?.symbol}</Paragraph>
              </div>
              <div className='flex items-start justify-between gap-2'>
                <div className='flex items-start justify-start gap-2'>
                  <NextImage
                    className='size-4 rounded-full'
                    src={findPosition?.pool?.token1?.logoURI}
                    alt={findPosition?.pool?.token1?.symbol}
                    width={16}
                    height={16}
                  />
                  <span>{formatAmount(findPosition?.fees?.feesRaw[1].toExact() || 0)}</span>
                </div>
                <Paragraph>{findPosition?.pool?.token1?.symbol}</Paragraph>
              </div>
            </div>
          </CustomTooltip>
        </div>
      )}
    </>
  )
}
