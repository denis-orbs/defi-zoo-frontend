'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Highlight from '@/components/highlight'
import Modal, { ModalBody } from '@/components/modal'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { cn } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { LockIcon, MergeIcon, SplitIcon, TransferIcon, UserIcon } from '@/svgs'

import DelegateManage from './delegateManage'
import LockManage from './lockManage'
import MergeManage from './mergeManage'
import SplitManage from './splitManage'
import TransferManage from './transferManage'

const ManageTypes = {
  lock: 'Lock',
  merge: 'Merge',
  split: 'Split',
  transfer: 'Transfer',
  delegate: 'Delegate',
}

export default function ManageModal({ veNFT, popup, setPopup }) {
  const [type, setType] = useState(null)
  const { t } = useTranslation()
  const { currentProject } = useProject()
  const { data: protocolToken } = useProtocolToken()

  const typesData = useMemo(
    () => [
      {
        content: (
          <div className='flex items-start gap-4 lg:items-center'>
            <Highlight>
              <LockIcon className='h-4 w-4' />
            </Highlight>
            <div className='flex flex-col gap-1'>
              <TextHeading>{t('Lock')}</TextHeading>
              <Paragraph className='text-sm'>
                {t(
                  `You can increase your voting power by extending your lock duration (once per epoch) or
                  adding more $${currentProject.token.symbol} to your locked position.`,
                )}
              </Paragraph>
            </div>
          </div>
        ),
        onClickHandler: () => {
          setType(ManageTypes.lock)
        },
      },
      {
        content: (
          <div className='flex items-start gap-4 lg:items-center'>
            <Highlight>
              <MergeIcon className='h-4 w-4' />
            </Highlight>
            <div className='flex flex-col gap-1'>
              <TextHeading>{t('Merge')}</TextHeading>
              <Paragraph className='text-sm'>
                {t(
                  `Use this option if you would like to merge two locked positions into one.
                  Since voting rewards are tied to your wallet, you will not lose them after the merge.`,
                )}
              </Paragraph>
            </div>
          </div>
        ),
        onClickHandler: () => {
          setType(ManageTypes.merge)
        },
      },
      {
        content: (
          <div className='flex items-start gap-4 lg:items-center'>
            <Highlight>
              <SplitIcon className='h-4 w-4' />
            </Highlight>
            <div className='flex flex-col gap-1'>
              <TextHeading>{t('Split')}</TextHeading>
              <Paragraph className='text-sm'>
                {t(
                  `You can split your ${currentProject.veNft.symbol} into smaller locked positions.
                  Only whole numbers are accepted when entering the amounts. Since voting rewards are tied to your wallet, you will not lose them after the split.`,
                )}
              </Paragraph>
            </div>
          </div>
        ),
        onClickHandler: () => {
          setType(ManageTypes.split)
        },
      },
      {
        content: (
          <div className='flex items-start gap-4 lg:items-center'>
            <Highlight>
              <TransferIcon className='h-4 w-4' />
            </Highlight>
            <div className='flex flex-col gap-1'>
              <TextHeading>{t('Transfer')}</TextHeading>
              <Paragraph className='text-sm'>
                {t(
                  `You can transfer your ${currentProject.veNft.symbol} to another wallet here. Since voting rewards are tied to your wallet, you will not lose them after the transfer.`,
                )}
              </Paragraph>
            </div>
          </div>
        ),
        onClickHandler: () => {
          setType(ManageTypes.transfer)
        },
      },
      {
        content: (
          <div className='flex items-start gap-4 lg:items-center'>
            <Highlight>
              <UserIcon className='h-4 w-4' />
            </Highlight>
            <div className='flex flex-col gap-1'>
              <TextHeading>{t('Delegate')}</TextHeading>
              <Paragraph className='text-sm'>
                {t('Delegate voting power to another wallet while retaining ownership and rewards.')}
              </Paragraph>
            </div>
          </div>
        ),
        onClickHandler: () => {
          setType(ManageTypes.delegate)
        },
      },
    ],
    [setType, t, currentProject],
  )

  return (
    <Modal
      isOpen={popup}
      closeModal={() => {
        setPopup(false)
      }}
      title={type ?? t(`Manage ${currentProject.veNft.symbol} #${veNFT?.id}`)}
      isBack={!!type}
      onClickHandler={() => {
        setType(null)
      }}
      onAfterClose={() => setType(null)}
      isIntl={!type}
    >
      {!type && (
        <ModalBody>
          <div className={cn('rounded-xl border border-neutral-700 bg-transparent')}>
            {typesData.map((ele, idx) => (
              <div
                className={cn(
                  'flex cursor-pointer items-center gap-4 border-b border-neutral-700 p-6 first:rounded-t-xl last:rounded-b-xl last:border-0 hover:bg-neutral-950 hover:bg-opacity-20',
                )}
                key={`selector-${idx}`}
                onClick={() => ele.onClickHandler()}
              >
                {ele.content}
              </div>
            ))}
          </div>
        </ModalBody>
      )}
      {type === ManageTypes.lock && <LockManage selected={veNFT} protocolToken={protocolToken} />}
      {type === ManageTypes.merge && <MergeManage selected={veNFT} />}
      {type === ManageTypes.split && <SplitManage selected={veNFT} setPopup={setPopup} />}
      {type === ManageTypes.transfer && <TransferManage selected={veNFT} setPopup={setPopup} />}
      {type === ManageTypes.delegate && <DelegateManage selected={veNFT} setPopup={setPopup} />}
    </Modal>
  )
}
