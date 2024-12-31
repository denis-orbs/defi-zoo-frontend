'use client'

import { useSearchParams } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'

import { EmphasisButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { EmphasisIconButton } from '@/components/buttons/IconButton'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import TokenInput from '@/components/input/TokenInput'
import Tabs from '@/components/tabs'
import Toggle from '@/components/toggle'
import CONTRACTS from '@/constant/contracts'
import { useAssets } from '@/context/assetsContext'
import { useProject } from '@/context/ProjectProvider'
import { useVeTHEsContext } from '@/context/veTHEsContext'
import useWallet from '@/hooks/useWallet'
import { formatAmount } from '@/lib/utils'
import { useChainSettings } from '@/state/settings/hooks'
import { SwitchVerticalIcon } from '@/svgs'

export default function VeTokenPage() {
  const { account } = useWallet()
  const [fromAsset, setFromAsset] = useState(null)
  const [fromAmount, setFromAmount] = useState('')
  const [fromAddress, setFromAddress] = useState(null)
  const [toAsset, setToAsset] = useState(null)
  const [toAddress, setToAddress] = useState(null)
  const assets = useAssets()
  const searchParams = useSearchParams()
  const { networkId } = useChainSettings()
  const { currentProject } = useProject()
  const date = new Date()
  const unlockAt = new Date(date.getFullYear() + 2, date.getMonth(), date.getDate())
  const [choseVeLynx, setChoseVeLynx] = useState(false)
  const { veTHEs } = useVeTHEsContext()
  const [veTHEId, setVeTHEId] = useState(null)

  const toAmount = useMemo(() => formatAmount(fromAmount, false, 2), [fromAmount])

  const veTHE = useMemo(
    () => (veTHEId ? veTHEs.find(item => Number(item?.id) === Number(veTHEId)) : null),
    [veTHEs, veTHEId],
  )

  useEffect(() => {
    if (!assets || !assets.length) return
    const inputCurrency = searchParams.get('inputCurrency')
    const outputCurrency = searchParams.get('outputCurrency')
    const from = inputCurrency
      ? assets.find(asset => asset.address.toLowerCase() === inputCurrency.toLowerCase())
      : null
    const to = outputCurrency
      ? assets.find(asset => asset.address.toLowerCase() === outputCurrency.toLowerCase())
      : null
    if (from && to) {
      setFromAsset(from)
      setToAsset(to)
      if (!fromAddress) setFromAddress(from.address)
      if (!toAddress) setToAddress(to.address)
    } else if (!from && to) {
      setFromAddress('BNB')
    } else if (from && from.address !== 'BNB' && !to) {
      setToAddress('BNB')
    } else {
      setFromAddress('BNB')
      setToAddress(CONTRACTS.veToken[networkId])
    }
  }, [assets, searchParams, fromAddress, toAddress, networkId])

  const percents = useMemo(
    () => [
      {
        label: '10%',
        onClickHandler: () => setFromAmount(fromAsset.balance.times(0.1).toString(10)),
      },
      {
        label: '25%',
        onClickHandler: () => setFromAmount(fromAsset.balance.times(0.25).toString(10)),
      },
      {
        label: '50%',
        onClickHandler: () => setFromAmount(fromAsset.balance.times(0.5).toString(10)),
      },
      {
        label: 'Max',
        onClickHandler: () => setFromAmount(fromAsset.balance.toString(10)),
      },
    ],
    [fromAsset, setFromAmount],
  )
  return (
    <div className='mx-auto flex max-w-[600px] flex-col space-y-4'>
      <div className='my-3 flex flex-col items-end gap-2'>
        <Tabs data={percents} />
        <div className='relative flex w-full flex-col gap-2'>
          <TokenInput
            asset={fromAsset}
            setAsset={asset => setFromAddress(asset.address)}
            otherAsset={toAsset}
            setOtherAsset={asset => setToAddress(asset.address)}
            amount={fromAmount}
            setAmount={setFromAmount}
            autoFocus
          />
          <TokenInput
            asset={toAsset}
            setAsset={asset => setToAddress(asset.address)}
            otherAsset={fromAsset}
            setOtherAsset={asset => setFromAddress(asset.address)}
            amount={toAmount}
            disabled
          />
          <EmphasisIconButton
            className='absolute bottom-0 left-0 right-0 top-0 z-10 m-auto'
            Icon={SwitchVerticalIcon}
            onClick={() => {
              setFromAddress(toAsset.address)
              setToAddress(fromAsset.address)
            }}
          />
        </div>
      </div>
      {toAmount && (
        <div className='fromto space-y-2'>
          <div className='flex w-full items-center justify-between text-sm'>
            <p className='color-neutral-200'>Your voting power will be</p>
            <p className='font-bold'>{formatAmount(fromAmount, false, 2)} veLYNX</p>
          </div>
          <div className='flex w-full items-center justify-between'>
            <p className='title'>Unlocking at</p>
            <p className='value'>{unlockAt.toLocaleDateString()}</p>
          </div>
          <div className='flex w-full items-center justify-between'>
            <p className='title'>Chose target veLynx</p>
            <Toggle checked={choseVeLynx} onChange={() => setChoseVeLynx(!choseVeLynx)} toggleId='choseVeLynx' />
          </div>
          {choseVeLynx && (
            <div className='flex flex-col items-end gap-2'>
              <VeTheDropdown
                className='w-full lg:w-[220px]'
                data={veTHEs.map(item => ({
                  ...item,
                  label: `${currentProject.veToken.name} #${item.id}`,
                }))}
                selected={veTHE ? `${currentProject.veToken.name} #${veTHE.id}` : ''}
                setSelected={ele => setVeTHEId(ele.id)}
                placeHolder={`Select ${currentProject.veToken.name}`}
                isLocale={false}
                noSearch
              />
              <p className='bg-warn/40 rounded-md p-2 text-sm italic text-white'>
                Merging into veLYNX will make the resulting unlock time: {unlockAt.toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      )}
      {account ? (
        <EmphasisButton className='mt-3 w-full' disabled={!fromAmount} onClick={() => {}}>
          REDEEM INTO {currentProject.veToken.name}
        </EmphasisButton>
      ) : (
        <ConnectButton className='mt-3 w-full' />
      )}
      {!choseVeLynx && (
        <p className='text-[14px] italic'>
          Redeeeming into {currentProject.veToken.name} will create you a new locked veNFT. It is possible to merge it
          into single veNFT on the Lock page after redemption.
        </p>
      )}
    </div>
  )
}
