'use client'

import React, { useMemo, useState } from 'react'
import { Address } from 'viem'

import Modal from '@/components/modal'
import Selection from '@/components/selection'

export default function ManageIntegralPositionModal({
  popup,
  setPopup,
  poolId,
}: {
  popup: boolean
  setPopup: (value: boolean) => void
  poolId: Address
}) {
  const [isRemove, setIsRemove] = useState(false)

  const manageSelections = useMemo(
    () => [
      {
        label: 'Add',
        active: !isRemove,
        onClickHandler: () => {
          setIsRemove(false)
        },
      },
      {
        label: 'Remove',
        active: isRemove,
        onClickHandler: () => {
          setIsRemove(true)
        },
      },
    ],
    [isRemove],
  )

  return (
    <Modal
      isOpen={popup}
      title='Manage Position'
      closeModal={() => {
        setPopup(false)
      }}
      zIndex={50}
      isIntl={false}
      background='bg-neutral-900'
    >
      <div className='inline-flex w-full flex-col gap-5 p-3 lg:px-6'>
        <Selection data={manageSelections} isFull />
      </div>
      {isRemove ? (
        <span>Remove {poolId}</span>
      ) : (
        <>
          <p className='px-3 pt-3 font-medium text-white lg:px-6'>Add Liquidity Options</p>
          <span>Add {poolId}</span>
        </>
      )}
    </Modal>
  )
}
