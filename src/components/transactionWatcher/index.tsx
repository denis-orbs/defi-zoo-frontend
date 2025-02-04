'use client'

import { GroupTransactionWatcher } from './GroupTransactionWatcher'
import { SingleTransactionWatcher } from './SingleTransactionWatcher'

export function TransactionWatcher() {
  return (
    <>
      <SingleTransactionWatcher />
      <GroupTransactionWatcher />
    </>
  )
}
