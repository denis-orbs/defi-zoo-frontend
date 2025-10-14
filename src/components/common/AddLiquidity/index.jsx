'use client'

import React, { useEffect, useState } from 'react'
import { useChainId } from 'wagmi'

import { FeatureFlag, isFeatureEnabled } from '@/config'
import { PAIR_TYPES } from '@/constant'
import { useUserBalances } from '@/state/assets'

import ChooseStrategy from './ChooseStrategy'
import FusionAdd from './FusionAdd'
import ManualAdd from './FusionAdd/ManualAdd'
import SelectPair from './SelectPair'
import V1Add from './V1Add'

let init = false

export default function AddLiquidity({ currentStep, setCurrentStep, pool, isModal = false, isAdd = false }) {
  const chainId = useChainId()
  const isAlgebraIntegralEnabled = isFeatureEnabled(chainId, FeatureFlag.AlgebraIntegral)
  const [pairType, setPairType] = useState(isAlgebraIntegralEnabled ? PAIR_TYPES.INTEGRAL : PAIR_TYPES.LSD)
  const [strategy, setStrategy] = useState()
  const [strategyMode, setStrategyMode] = useState('automatic')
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
        (hasStrategySubpools || pairType === PAIR_TYPES.LSD || pairType === PAIR_TYPES.INTEGRAL ? (
          <ChooseStrategy
            pairType={pairType}
            firstAsset={firstAsset}
            secondAsset={secondAsset}
            strategy={strategy}
            setStrategy={setStrategy}
            setCurrentStep={setCurrentStep}
            strategyMode={strategyMode}
            setStrategyMode={setStrategyMode}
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
      {currentStep === 2 &&
        (strategyMode === 'automatic' ? (
          <FusionAdd strategy={isAdd ? pool : strategy} isModal={isModal} isAdd={isAdd} />
        ) : (
          <ManualAdd firstAsset={firstAsset} secondAsset={secondAsset} isReverse={isReverse} isModal={isModal} />
        ))}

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
