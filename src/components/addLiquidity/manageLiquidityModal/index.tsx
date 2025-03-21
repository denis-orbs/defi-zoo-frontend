'use client'

import React from 'react'

import ChooseStrategyV2 from '@/components/addLiquidity/ChooseStrategyV2'
import StrategyRenderer from '@/components/addLiquidity/strategies/StrategyRenderer'
import IconGroup from '@/components/icongroup'
import Modal, { ModalBody } from '@/components/modal'
import { TextHeading } from '@/components/typography'
import { Pair } from '@/state/pairs'
// import LiquidityChart from '@/components/manageLiquidityModal/LiquidityChart'
import { Pool } from '@/state/pools'

interface ManageLiquidityModalProps {
  isOpen: boolean
  onClose: () => void
  pair?: Pair
  pool?: Pool
}

// Passing a pair vs pool
// If a pair is passed then the user gets to choose a strategy unless there is only one
// If a pool is passed then the user can't choose a strategy as its already selected
export default function ManageLiquidityModalV2({ isOpen, onClose, pair, pool }: ManageLiquidityModalProps) {
  // Use either pool or pair tokens for the title
  const token0 = pool?.token0 || pair?.token0
  const token1 = pool?.token1 || pair?.token1

  console.log('selected pool', pool)

  return (
    <Modal
      isOpen={isOpen}
      closeModal={onClose}
      zIndex={50}
      background='bg-neutral-900'
      isIntl={false}
      title={
        token0 && token1 ? (
          <div className='flex items-center gap-3'>
            <IconGroup
              className='-space-x-2'
              classNames={{ image: 'w-8 h-8 outline-2' }}
              logo1={token0.logoURI}
              logo2={token1.logoURI}
            />
            <TextHeading>
              {token0.symbol}/{token1.symbol}
            </TextHeading>
          </div>
        ) : null
      }
    >
      {/* <PoolTitle strategy={selectedPool} /> </ModalHeader> */}
      <ModalBody className=''>{pool ? <StrategyRenderer pool={pool} /> : <ChooseStrategyV2 pair={pair} />}</ModalBody>
    </Modal>
  )
}
