'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PrimaryButton } from '@/components/buttons/Button'
import Input from '@/components/input'
import { ModalBody, ModalFooter } from '@/components/modal'
import Selection from '@/components/selection'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { warnToast } from '@/lib/notify'
import { formatAmount, isInvalidAmount } from '@/lib/utils'
import { useSplitVeNFT } from '@/state/veNFT/hooks'

const validNumber = val => (val === '' ? 0 : Number(val))

export default function SplitManage({ selected, setPopup }) {
  const [numberOfInputs, setNumberOfInputs] = useState(2)
  const [customInput, setCustomInput] = useState('')
  const [isCustom, setIsCustom] = useState(false)
  const [percentArr, setPercentArr] = useState([])
  const { mutate: split, isPending } = useSplitVeNFT()
  const { t } = useTranslation()
  const { currentProject } = useProject()

  const lockSelections = useMemo(
    () => [
      {
        label: '2 splits',
        active: numberOfInputs === 2 && !isCustom,
        onClickHandler: () => {
          setCustomInput('')
          setIsCustom(false)
          setNumberOfInputs(2)
        },
      },
      {
        label: '3 splits',
        active: numberOfInputs === 3 && !isCustom,
        onClickHandler: () => {
          setCustomInput('')
          setIsCustom(false)
          setNumberOfInputs(3)
        },
      },
      {
        label: '4 splits',
        active: numberOfInputs === 4 && !isCustom,
        onClickHandler: () => {
          setCustomInput('')
          setIsCustom(false)
          setNumberOfInputs(4)
        },
      },
      {
        label: 'Custom',
        active: isCustom,
        onClickHandler: () => {
          setIsCustom(true)
        },
      },
    ],
    [numberOfInputs, isCustom],
  )

  useEffect(() => {
    const fixedArr = []
    const target = customInput !== '' ? customInput : numberOfInputs
    for (let i = 0; i < target; i++) {
      fixedArr.push('')
    }
    setPercentArr(fixedArr)
  }, [numberOfInputs, customInput])

  const total = useMemo(() => percentArr.reduce((sum, cur) => sum + validNumber(cur), 0), [percentArr])

  const errorMsg = useMemo(() => {
    let isError = false
    for (let i = 0; i < percentArr.length; i++) {
      if (validNumber(percentArr[i]) === 0) {
        isError = true
        break
      }
    }
    if (isError) {
      return 'All the fields must be filled.'
    }
    if (total !== 100) {
      return 'Total Split Amount must be 100%.'
    }
    return null
  }, [percentArr, total])

  return (
    <>
      <ModalBody>
        <div className='flex flex-col gap-2'>
          <TextHeading>{t(`Split ${currentProject.veNft.symbol} #${selected.id} into`)}</TextHeading>
          <Selection data={lockSelections} isFull />
        </div>
        {isCustom && (
          <div className='flex flex-col gap-2 border-b border-neutral-700 pb-5'>
            <TextHeading>{t('Total Splits (Max 10)')}</TextHeading>
            <Input
              val={customInput}
              onChange={e => {
                if (!isInvalidAmount(e.target.value)) {
                  const nums = Number(e.target.value)
                  setCustomInput(Math.max(Math.min(10, nums), 5))
                } else {
                  setCustomInput('')
                }
              }}
              placeholder='Enter splits amount'
            />
          </div>
        )}
        <div className='flex max-h-[300px] flex-col gap-4 overflow-auto'>
          {percentArr.map((item, idx) => (
            <div className='flex flex-col gap-2' key={`split${idx}`}>
              <div className='flex items-center justify-between'>
                <TextHeading>{t('Split [x]', { x: idx + 1 })}</TextHeading>
                <Paragraph>
                  {currentProject.veNft.symbol} {t('Amount')}:{' '}
                  {formatAmount(selected.voting_amount.times(validNumber(item)).div(100))}
                </Paragraph>
              </div>
              <Input
                val={item}
                onChange={e => {
                  const val = validNumber(e.target.value)
                  const temp = [...percentArr]
                  if (val > 0) {
                    const newVal =
                      total - validNumber(percentArr[idx]) + val > 100
                        ? 100 - total + validNumber(percentArr[idx])
                        : val
                    temp[idx] = newVal > 0 ? newVal : ''
                    setPercentArr(temp)
                  } else {
                    temp[idx] = ''
                    setPercentArr(temp)
                  }
                }}
                suffix='%'
                placeholder='Enter a value'
              />
            </div>
          ))}
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph>{t('Total Split Amount')}</Paragraph>
          <TextHeading>{total}%</TextHeading>
        </div>
      </ModalBody>
      <ModalFooter className='flex flex-col-reverse gap-4 lg:flex-row'>
        <PrimaryButton
          className='w-full'
          onClick={() => {
            if (errorMsg) {
              warnToast(errorMsg, 'warn')
              return
            }
            split(
              { fromVeNFT: selected, weights: percentArr },
              {
                onSuccess: () => {
                  setPopup(false)
                },
              },
            )
          }}
          disabled={isPending}
        >
          {isPending ? t('Splitting...') : t('Split')}
        </PrimaryButton>
      </ModalFooter>
    </>
  )
}
