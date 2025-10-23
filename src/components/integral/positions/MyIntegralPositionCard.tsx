'use client'

import React from 'react'

import { useFormattedIntegralPositions } from '@/state/integral/positions/hooks'
import { Pool } from '@/state/pools'

import IntegralPositionCard from './IntegralPositionCard'

export default function MyIntegralPositionCard({ pool }: { pool: Pool }) {
  const positions = useFormattedIntegralPositions(pool.address)
  return (
    <>
      {positions.length > 0 &&
        positions
          .filter(position => position.liquidityUSD > 0)
          .map(position => (
            <IntegralPositionCard position={position} isSingleCard key={`position-${pool.address}-${position.id}`} />
          ))}
    </>
  )
}
