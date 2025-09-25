'use client'

import React, { useMemo, useState } from 'react'
import { tac } from 'viem/chains'
import { useChainId } from 'wagmi'

import AddLiquidity from '@/components/common/AddLiquidity'
import Modal from '@/components/modal'
import Selection from '@/components/selection'
import { Manager } from '@/state/pools/types'

import RemovePosition from './RemovePosition'
import UnstakePosition from './UnstakePosition'
import PoolTitle from '../PoolTitle'

export default function ManagePositionModal({ popup, setPopup, strategy }) {
  const [indexTab, setIndexTab] = useState(0)
  const chainId = useChainId()
  const currentStep = useMemo(
    () => (strategy.fusion || strategy.gamma || strategy.manager === Manager.CLASSIC || chainId === tac.id ? 1 : 2),
    [strategy, chainId],
  )
  const hasGaugeBalance = useMemo(() => strategy?.account?.gaugeBalance?.gt?.(0), [strategy])
  const manageSelections = useMemo(
    () => [
      {
        label: 'Add',
        active: indexTab === 0,
        onClickHandler: () => {
          setIndexTab(0)
        },
      },
      {
        label: 'Remove',
        active: indexTab === 1,
        onClickHandler: () => {
          setIndexTab(1)
        },
      },
      ...(hasGaugeBalance
        ? [
            {
              label: 'Unstake',
              active: indexTab === 2,
              onClickHandler: () => {
                setIndexTab(2)
              },
            },
          ]
        : []),
    ],
    [indexTab, hasGaugeBalance],
  )

  return (
    <Modal
      isOpen={popup}
      title='Manage Position'
      closeModal={() => {
        setPopup(false)
      }}
    >
      <div className='inline-flex w-full flex-col gap-5 p-3 lg:px-6'>
        <PoolTitle strategy={strategy} />
        <Selection data={manageSelections} isFull />
      </div>
      {indexTab === 0 && (
        <>
          <p className='px-3 pt-3 font-medium text-white lg:px-6'>Add Liquidity Options</p>
          <AddLiquidity pool={strategy} currentStep={currentStep} isModal isAdd />
        </>
      )}
      {indexTab === 1 && <RemovePosition strategy={strategy} setPopup={setPopup} isManage />}
      {indexTab === 2 && <UnstakePosition pair={strategy} />}
    </Modal>
  )
}
