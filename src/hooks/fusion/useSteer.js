import BigNumber from 'bignumber.js'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { v4 as uuidv4 } from 'uuid'
import { maxUint256 } from 'viem'
import { useAccount } from 'wagmi'

import { CONTRACTS } from '@/config'
import { TXN_STATUS } from '@/constant'
import useWallet from '@/hooks/useWallet'
import { readCall } from '@/lib/contractActions'
import { getERC20Contract, getGaugeContract, getSteerManager, getWBNBContract } from '@/lib/contracts'
import { fromWei, toWei } from '@/lib/utils'
import { useV3MintActionHandlers } from '@/stateV1/fusion/hooks'
import { useTxn } from '@/stateV1/transactions/hooks'

export const useSteerAdd = () => {
  const [pending, setPending] = useState(false)
  const { address: account, chainId } = useAccount()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const { t } = useTranslation()

  const { onFieldAInput, onFieldBInput } = useV3MintActionHandlers()

  const onSteerAdd = useCallback(
    async (amountA, amountB, amountToWrap, steerPair) => {
      const baseCurrency = amountA.currency
      const quoteCurrency = amountB.currency
      const baseCurrencyAddress = baseCurrency.wrapped ? baseCurrency.wrapped.address.toLowerCase() : ''
      const quoteCurrencyAddress = quoteCurrency.wrapped ? quoteCurrency.wrapped.address.toLowerCase() : ''
      const steerPairAddress = steerPair ? steerPair.address : undefined
      if (!amountA || !amountB || !steerPairAddress) return

      const key = uuidv4()
      const wrapuuid = uuidv4()
      const approve1uuid = uuidv4()
      const approve2uuid = uuidv4()
      const supplyuuid = uuidv4()

      const firstContract = getERC20Contract(baseCurrencyAddress)
      const secondContract = getERC20Contract(quoteCurrencyAddress)
      const steerPeripheryContract = CONTRACTS.steerPeriphery[chainId]

      const baseAllowance = await readCall(firstContract, 'allowance', [account, steerPairAddress], chainId)
      const isFirstApproved = fromWei(baseAllowance, baseCurrency.decimals).gte(amountA.toExact())
      const quoteAllowance = await readCall(secondContract, 'allowance', [account, steerPairAddress], chainId)
      const isSecondApproved = fromWei(quoteAllowance, quoteCurrency.decimals).gte(amountB.toExact())

      startTxn({
        key,
        title: t('Add Liquidity'),
        transactions: {
          ...(amountToWrap && {
            [wrapuuid]: {
              desc: t('Wrap'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          ...(!isFirstApproved && {
            [approve1uuid]: {
              desc: `${t('Approve')} ${baseCurrency.symbol}`,
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          ...(!isSecondApproved && {
            [approve2uuid]: {
              desc: `${t('Approve')} ${quoteCurrency.symbol}`,
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [supplyuuid]: {
            desc: t('Add Liquidity'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)

      if (amountToWrap) {
        const wbnbContract = getWBNBContract()
        if (!(await writeTxn(key, wrapuuid, wbnbContract, 'deposit', [], amountToWrap.toString(10)))) {
          setPending(false)
          return
        }
      }

      if (!isFirstApproved) {
        if (!(await writeTxn(key, approve1uuid, firstContract, 'approve', [steerPairAddress, maxUint256]))) {
          setPending(false)
          return
        }
      }

      if (!isSecondApproved) {
        if (!(await writeTxn(key, approve2uuid, secondContract, 'approve', [steerPairAddress, maxUint256]))) {
          setPending(false)
          return
        }
      }

      const firstParam = (
        baseCurrencyAddress === steerPair.token0.address.toLowerCase() ? amountA : amountB
      ).numerator.toString()
      const secondParam = (
        baseCurrencyAddress === steerPair.token0.address.toLowerCase() ? amountB : amountA
      ).numerator.toString()

      const minFirstParam = new BigNumber(firstParam).times(0.99).toFixed(0)
      const minSecondParam = new BigNumber(secondParam).times(0.99).toFixed(0)

      if (
        !(await writeTxn(key, supplyuuid, steerPeripheryContract, 'deposit', [
          steerPairAddress,
          firstParam,
          secondParam,
          minFirstParam,
          minSecondParam,
          account,
        ]))
      ) {
        setPending(false)
        return
      }

      onFieldAInput('')
      onFieldBInput('')
      endTxn({
        key,
        final: 'Liquidity Add Successful',
      })
      setPending(false)
    },
    [account, chainId, startTxn, writeTxn, endTxn, onFieldAInput, onFieldBInput, t],
  )

  return { onSteerAdd, pending }
}

export const useSteerRemove = () => {
  const [pending, setPending] = useState(false)
  const { account } = useWallet()
  const { startTxn, endTxn, writeTxn } = useTxn()
  const { t } = useTranslation()

  const { onFieldAInput, onFieldBInput } = useV3MintActionHandlers()

  const onSteerRemove = useCallback(
    async (pool, amount, callback) => {
      const key = uuidv4()
      const removeuuid = uuidv4()

      startTxn({
        key,
        title: t('Remove Liquidity'),
        transactions: {
          [removeuuid]: {
            desc: t('Remove Liquidity'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)
      const steerManagerContract = getSteerManager(pool.address)

      if (
        !(await writeTxn(key, removeuuid, steerManagerContract, 'withdraw', [toWei(amount).toFixed(0), 0, 0, account]))
      ) {
        setPending(false)
        return
      }

      callback()
      onFieldAInput('')
      onFieldBInput('')
      endTxn({
        key,
        final: 'Liquidity Remove Successful',
      })
      setPending(false)
    },
    [account, startTxn, writeTxn, endTxn, onFieldAInput, onFieldBInput, t],
  )

  return { onSteerRemove, pending }
}

export const useSteerAddAndStake = () => {
  const [pending, setPending] = useState(false)
  const { address: account, chainId } = useAccount()
  const { startTxn, endTxn, writeTxn, updateTxn } = useTxn()
  const { t } = useTranslation()

  const { onFieldAInput, onFieldBInput } = useV3MintActionHandlers()

  const onSteerAddAndStake = useCallback(
    async (amountA, amountB, amountToWrap, steerPair) => {
      const baseCurrency = amountA.currency
      const quoteCurrency = amountB.currency
      const baseCurrencyAddress = baseCurrency.wrapped ? baseCurrency.wrapped.address.toLowerCase() : ''
      const quoteCurrencyAddress = quoteCurrency.wrapped ? quoteCurrency.wrapped.address.toLowerCase() : ''
      const steerPairAddress = steerPair ? steerPair.address : undefined
      if (!amountA || !amountB || !steerPairAddress) return

      const key = uuidv4()
      const wrapuuid = uuidv4()
      const approve1uuid = uuidv4()
      const approve2uuid = uuidv4()
      const supplyuuid = uuidv4()
      const approve3uuid = uuidv4()
      const stakeuuid = uuidv4()

      const firstContract = getERC20Contract(baseCurrencyAddress)
      const secondContract = getERC20Contract(quoteCurrencyAddress)
      const steerPeripheryContract = CONTRACTS.steerPeriphery[chainId]

      const baseAllowance = await readCall(firstContract, 'allowance', [account, steerPairAddress], chainId)
      const isFirstApproved = fromWei(baseAllowance, baseCurrency.decimals).gte(amountA.toExact())
      const quoteAllowance = await readCall(secondContract, 'allowance', [account, steerPairAddress], chainId)
      const isSecondApproved = fromWei(quoteAllowance, quoteCurrency.decimals).gte(amountB.toExact())

      startTxn({
        key,
        title: t('Add and Stake Liquidity'),
        transactions: {
          ...(amountToWrap && {
            [wrapuuid]: {
              desc: t('Wrap'),
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          ...(!isFirstApproved && {
            [approve1uuid]: {
              desc: `${t('Approve')} ${baseCurrency.symbol}`,
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          ...(!isSecondApproved && {
            [approve2uuid]: {
              desc: `${t('Approve')} ${quoteCurrency.symbol}`,
              status: TXN_STATUS.START,
              hash: null,
            },
          }),
          [supplyuuid]: {
            desc: t('Add Liquidity'),
            status: TXN_STATUS.START,
            hash: null,
          },
          [approve3uuid]: {
            desc: t('Approve LP Token'),
            status: TXN_STATUS.START,
            hash: null,
          },
          [stakeuuid]: {
            desc: t('Stake LP Token'),
            status: TXN_STATUS.START,
            hash: null,
          },
        },
      })

      setPending(true)

      if (amountToWrap) {
        const wbnbContract = getWBNBContract()
        if (!(await writeTxn(key, wrapuuid, wbnbContract, 'deposit', [], amountToWrap.toString(10)))) {
          setPending(false)
          return
        }
      }

      if (!isFirstApproved) {
        if (!(await writeTxn(key, approve1uuid, firstContract, 'approve', [steerPairAddress, maxUint256]))) {
          setPending(false)
          return
        }
      }

      if (!isSecondApproved) {
        if (!(await writeTxn(key, approve2uuid, secondContract, 'approve', [steerPairAddress, maxUint256]))) {
          setPending(false)
          return
        }
      }

      const firstParam = (
        baseCurrencyAddress === steerPair.token0.address.toLowerCase() ? amountA : amountB
      ).numerator.toString()
      const secondParam = (
        baseCurrencyAddress === steerPair.token0.address.toLowerCase() ? amountB : amountA
      ).numerator.toString()

      const minFirstParam = new BigNumber(firstParam).times(0.99).toFixed(0)
      const minSecondParam = new BigNumber(secondParam).times(0.99).toFixed(0)

      if (
        !(await writeTxn(key, supplyuuid, steerPeripheryContract, 'deposit', [
          steerPairAddress,
          firstParam,
          secondParam,
          minFirstParam,
          minSecondParam,
          account,
        ]))
      ) {
        setPending(false)
        return
      }

      // Get LP balance and approve gauge
      const lpContract = getERC20Contract(steerPairAddress)
      const lpBalance = await readCall(lpContract, 'balanceOf', [account], chainId)
      const gaugeContract = getGaugeContract(steerPair.gauge.address)
      const gaugeAllowance = await readCall(lpContract, 'allowance', [account, steerPair.gauge.address], chainId)

      if (gaugeAllowance.toString() === '0') {
        if (!(await writeTxn(key, approve3uuid, lpContract, 'approve', [steerPair.gauge.address, maxUint256]))) {
          setPending(false)
          return
        }
      } else {
        updateTxn({
          key,
          uuid: approve3uuid,
          status: TXN_STATUS.SUCCESS,
        })
      }

      if (!(await writeTxn(key, stakeuuid, gaugeContract, 'deposit', [lpBalance]))) {
        setPending(false)
        return
      }

      onFieldAInput('')
      onFieldBInput('')
      endTxn({
        key,
        final: 'Liquidity Added and Staked',
      })
      setPending(false)
    },
    [account, chainId, startTxn, writeTxn, updateTxn, endTxn, onFieldAInput, onFieldBInput, t],
  )

  return { onSteerAddAndStake, pending }
}
