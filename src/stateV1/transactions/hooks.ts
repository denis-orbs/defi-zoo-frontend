import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { ContractFunctionParameters } from 'viem'
import { useChainId } from 'wagmi'

import { SupportedChainIds } from '@/config'
import { TXN_STATUS } from '@/constant'
import { sendCall, waitCall, writeCall } from '@/lib/contractActions'
import { errorToast, successToast } from '@/lib/notify'
import { EvmAddress, HexData } from '@/types'

import {
  closeTransaction,
  closeTransactionPopup,
  completeTransaction,
  openRetryTransactionModal,
  openTransaction,
  updateTransaction,
} from './actions'

export const useTxn = () => {
  const chainId = useChainId() as SupportedChainIds
  const dispatch = useDispatch()

  const startTxn = useCallback(
    (params: Parameters<typeof openTransaction>[0]) => {
      dispatch(openTransaction(params))
    },
    [dispatch],
  )

  const updateTxn = useCallback(
    (params: Parameters<typeof updateTransaction>[0]) => {
      dispatch(updateTransaction(params))
    },
    [dispatch],
  )

  const endTxn = useCallback(
    (params: Parameters<typeof completeTransaction>[0]) => {
      dispatch(completeTransaction(params))
    },
    [dispatch],
  )

  const closeTxn = useCallback(() => {
    dispatch(closeTransaction())
  }, [dispatch])

  const askUserToRetry = useCallback(
    (params: Parameters<typeof openRetryTransactionModal>[0]['params']) =>
      new Promise(resolve => {
        dispatch(openRetryTransactionModal({ params, resolver: resolve }))
      }),
    [dispatch],
  )

  const writeTxn = useCallback(
    async (
      key: string,
      uuid: string,
      contract: ContractFunctionParameters,
      method: string,
      params = [],
      msgValue = 0n,
    ) => {
      let hash
      updateTxn({
        key,
        uuid,
        status: TXN_STATUS.WAITING,
      })
      try {
        hash = await writeCall(contract, method, params, msgValue, chainId)
        updateTxn({
          key,
          uuid,
          status: TXN_STATUS.PENDING,
          hash,
        })
        const txnReceipt = await waitCall(hash)
        updateTxn({
          key,
          uuid,
          status: TXN_STATUS.SUCCESS,
          hash,
        })
        successToast('Transaction confirmed', hash, chainId)
        console.log('txnReceipt :>> ', txnReceipt)
        return hash
        // TODO: Provide better error handling
      } catch (error: any) {
        console.log(error)
        console.log(error?.shortMessage)
        if (error && error.name === 'TransactionReceiptNotFoundError') {
          // Fix case if RPC error -> still shows tx
          updateTxn({
            key,
            uuid,
            status: TXN_STATUS.SUCCESS,
            hash,
          })
          successToast('Transaction confirmed', hash, chainId)
          return true
        }
        updateTxn({
          key,
          uuid,
          status: TXN_STATUS.FAILED,
          hash,
        })
        errorToast('Error', error.shortMessage)
        const userWantsToRetry = await askUserToRetry({ key, uuid, contract, method, params, msgValue })
        if (userWantsToRetry) {
          return writeTxn(key, uuid, contract, method, params, msgValue) // retry
        }
        return false
      }
    },
    [updateTxn, chainId, askUserToRetry],
  )

  const sendTxn = useCallback(
    async (key: string, uuid: string, to: EvmAddress, data: HexData, value = 0n) => {
      let hash
      updateTxn({
        key,
        uuid,
        status: TXN_STATUS.WAITING,
      })
      try {
        hash = await sendCall(to, data, value, chainId)
        updateTxn({
          key,
          uuid,
          status: TXN_STATUS.PENDING,
          hash,
        })
        const txnReceipt = await waitCall(hash)
        updateTxn({
          key,
          uuid,
          status: TXN_STATUS.SUCCESS,
          hash,
        })
        successToast('Transaction confirmed', hash, chainId)
        console.log('txnReceipt :>> ', txnReceipt)
        return true
        // TODO: Better error handling
      } catch (error: any) {
        console.log(error)
        console.log(error?.shortMessage)
        if (error && error.name === 'TransactionReceiptNotFoundError') {
          // Fix case if RPC error -> still shows tx
          updateTxn({
            key,
            uuid,
            status: TXN_STATUS.SUCCESS,
            hash,
          })
          successToast('Transaction confirmed', hash, chainId)
          return true
        }
        updateTxn({
          key,
          uuid,
          status: TXN_STATUS.FAILED,
          hash,
        })
        errorToast('Error', error.shortMessage)
        return false
      }
    },
    [updateTxn, chainId],
  )

  const closeTxnModal = useCallback(() => {
    dispatch(closeTransactionPopup())
  }, [dispatch])

  return { startTxn, updateTxn, endTxn, closeTxn, writeTxn, sendTxn, closeTxnModal }
}
