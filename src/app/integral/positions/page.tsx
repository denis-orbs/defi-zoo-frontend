'use client'

import Link from 'next/link'
import React from 'react'
import { useAccount } from 'wagmi'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import { TextHeading } from '@/components/typography'
import { useUserIntegralPositions } from '@/state/algebra/hooks'
import { collectIntegralFees } from '@/state/algebra/mutations'

export default function IntegralPositionsPage() {
  const { address } = useAccount()
  const { data, isLoading, refetch } = useUserIntegralPositions()

  return (
    <div className='mx-auto w-full max-w-6xl p-4 lg:p-6'>
      <div className='mb-4 flex items-center justify-between'>
        <TextHeading className='text-2xl'>Integral Positions</TextHeading>
        <div className='flex items-center gap-2'>
          <PrimaryButton onClick={() => refetch()}>Refresh</PrimaryButton>
          <Link href='/pools'>
            <PrimaryButton>Create Position</PrimaryButton>
          </Link>
        </div>
      </div>

      <Box className='w-full'>
        {!address ? (
          <div className='p-6 text-center text-neutral-300'>Connect wallet to view your positions.</div>
        ) : isLoading ? (
          <div className='p-6 text-center text-neutral-300'>Loading positions…</div>
        ) : !data || data.length === 0 ? (
          <div className='p-6 text-center text-neutral-300'>No Integral positions found.</div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full table-auto text-sm'>
              <thead>
                <tr className='text-left text-neutral-300'>
                  <th className='px-4 py-3'>Token ID</th>
                  <th className='px-4 py-3'>Pool</th>
                  <th className='px-4 py-3'>Range</th>
                  <th className='px-4 py-3'>Liquidity</th>
                  <th className='px-4 py-3'>Unclaimed Fees</th>
                  <th className='px-4 py-3'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map(p => (
                  <tr key={p.tokenId} className='border-t border-neutral-800'>
                    <td className='px-4 py-3'>{p.tokenId}</td>
                    <td className='px-4 py-3'>{p.symbol}</td>
                    <td className='px-4 py-3'>
                      [{p.tickLower} , {p.tickUpper}]
                    </td>
                    <td className='px-4 py-3'>{p.liquidity?.toString?.() ?? String(p.liquidity)}</td>
                    <td className='px-4 py-3'>
                      {p.fees?.amount0?.toString?.()} / {p.fees?.amount1?.toString?.()}
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-2'>
                        <PrimaryButton disabled>Increase</PrimaryButton>
                        <PrimaryButton disabled>Remove</PrimaryButton>
                        <PrimaryButton
                          onClick={async () => {
                            if (!address) return
                            try {
                              await collectIntegralFees({
                                tokenId: p.tokenId,
                                recipient: address,
                                chainId: p.asset0.chainId,
                              })
                              await refetch()
                            } catch {
                              // noop
                            }
                          }}
                        >
                          Collect
                        </PrimaryButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Box>
    </div>
  )
}
