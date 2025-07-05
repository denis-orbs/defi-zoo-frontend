'use client'

import React, { useEffect, useState } from 'react'

import ChooseStrategyV2 from '@/components/addLiquidity/ChooseStrategyV2'
import { PAIR_TYPES } from '@/constant'
import { useUserBalances } from '@/state/assets'

import ChooseStrategy from './ChooseStrategy'
import FusionAdd from './FusionAdd'
import ManualAdd from './FusionAdd/ManualAdd'
import SelectPair from './SelectPair'
import V1Add from './V1Add'

let init = false

export default function AddLiquidity({ currentStep, setCurrentStep, pool, isModal = false, isAdd = false }) {
  const [pairType, setPairType] = useState(PAIR_TYPES.LSD)
  const [strategy, setStrategy] = useState()
  const [isAutomatic, setIsAutomatic] = useState(true)
  const [isReverse, setIsReverse] = useState(true)
  const [firstAsset, setFirstAsset] = useState()
  const [secondAsset, setSecondAsset] = useState()
  const [firstAddress, setFirstAddress] = useState()
  const [secondAddress, setSecondAddress] = useState()
  const [isUniswap4, setIsUniswap4] = useState(false)

  const { data: assets } = useUserBalances()

  const hasStrategySubpools = pool?.subpools?.some(subpool => subpool.isGamma || subpool.isFusion)

  useEffect(() => {
    if (!init && pool) {
      init = true
      setPairType(pool.type)
      setFirstAddress(pool.token0.address)
      setSecondAddress(pool.token1.address)
      setIsUniswap4(pool.isUniswap4 || false)
    }
  }, [assets, pool, firstAsset, secondAsset, pairType])

  useEffect(() => {
    setFirstAsset(assets?.find(ele => ele.address === firstAddress))
    setSecondAsset(assets?.find(ele => ele.address === secondAddress))
  }, [assets, firstAddress, secondAddress])

  useEffect(() => () => (init = false), [])

  return (
    <>
      {currentStep === 0 && (
        <SelectPair
          fromAsset={firstAsset}
          setFromAddress={setFirstAddress}
          toAsset={secondAsset}
          setToAddress={setSecondAddress}
          pairType={pairType}
          setPairType={setPairType}
          setCurrentStep={setCurrentStep}
          isModal={isModal}
        />
      )}
      {currentStep === 1 &&
        (hasStrategySubpools || pairType === PAIR_TYPES.LSD ? (
          <ChooseStrategy
            pairType={pairType}
            firstAsset={firstAsset}
            secondAsset={secondAsset}
            strategy={strategy}
            setStrategy={setStrategy}
            setCurrentStep={setCurrentStep}
            isAutomatic={isAutomatic}
            setIsAutomatic={setIsAutomatic}
            isReverse={isReverse}
            setIsReverse={setIsReverse}
            isModal={isModal}
            isUniswap4={isUniswap4}
          />
        ) : (
          <V1Add
            pairType={pairType}
            firstAsset={firstAsset}
            setFirstAddress={setFirstAddress}
            secondAsset={secondAsset}
            setSecondAddress={setSecondAddress}
            isModal={isModal}
            isAdd={isAdd}
          />
        ))}
      {currentStep === 2 && isAutomatic && !isUniswap4 && (
        <FusionAdd strategy={isAdd ? pool : strategy} isModal={isModal} isAdd={isAdd} />
      )}
      {currentStep === 2 && !isAutomatic && !isUniswap4 && (
        <ManualAdd firstAsset={firstAsset} secondAsset={secondAsset} isReverse={isReverse} isModal={isModal} />
      )}
      {currentStep === 2 && isAutomatic && isUniswap4 && <ChooseStrategyV2 pair={pool} />}

      {currentStep === 3 && (
        <V1Add
          pairType={pairType}
          firstAsset={firstAsset}
          setFirstAddress={setFirstAddress}
          secondAsset={secondAsset}
          setSecondAddress={setSecondAddress}
          isModal={isModal}
          isAdd={isAdd}
        />
      )}
    </>
  )
}
