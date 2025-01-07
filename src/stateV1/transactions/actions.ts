import { createAction } from '@reduxjs/toolkit'

import { TxnStatus } from '@/constant'

export type Transaction = {
  desc: string
  hash: string | null
  status: TxnStatus
}

export const openTransaction = createAction<{
  title: string
  transactions: {
    [uuid: string]: Transaction
  }
  key: string
}>('transactions/openTransaction')

export const updateTransaction = createAction<{
  key: string
  uuid: string
  hash?: string | null
  status: TxnStatus
}>('transactions/updateTransaction')

export const completeTransaction = createAction<{
  final: string
  link: string | null
  key: string
}>('transactions/completeTransaction')

export const closeTransaction = createAction('transactions/closeTransaction')
export const clearAllTransactions = createAction('transactions/clearAllTransactions')
export const finalizeTransaction = createAction('transactions/finalizeTransaction')
export const checkedTransaction = createAction('transactions/checkedTransaction')
export const closeTransactionPopup = createAction('transactions/closeTransactionPopup')
// eslint-disable-next-line no-spaced-func
export const openRetryTransactionModal = createAction<{
  params: any
  // eslint-disable-next-line func-call-spacing
  resolver: (_value: unknown) => void
}>('transactions/openRetryTransactionModal')

export const closeRetryTransactionModal = createAction('transactions/closeRetryTransactionModal')
export const clearRetryParams = createAction('transactions/clearRetryParams')
