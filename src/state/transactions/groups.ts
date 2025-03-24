import { getQueryClient } from '@/lib/queryClientInstance'

import { TRANSACTIONS_KEY } from './constants'
import { Transaction, TransactionGroup, TransactionStatus, TransactionStore } from './types'
import { debugLog } from './utils'

// Store active transaction groups
const activeGroups = new Map<string, TransactionGroup>()

// Simplified input type for starting a group
interface StartGroupInput {
  title: string
  description?: string
  steps: {
    title: string
    description?: string
  }[]
}

const getGroupStatus = (steps: TransactionGroup['steps']): TransactionStatus => {
  if (steps.some(step => step.status === 'error')) return 'error'
  if (steps.some(step => step.status === 'failed')) return 'failed'
  if (steps.some(step => step.status === 'signature_rejected')) return 'signature_rejected'
  if (steps.every(step => step.status === 'confirmed')) return 'confirmed'
  if (steps.some(step => step.status === 'pending')) return 'pending'
  if (steps.some(step => step.status === 'submitted')) return 'submitted'
  return 'request_signature'
}

export const startTransactionGroup = ({ title, description, steps }: StartGroupInput) => {
  const id = `group-${Date.now()}`
  const newGroup: TransactionGroup = {
    id,
    title,
    description,
    timestamp: Date.now(),
    status: 'request_signature',
    steps: steps.map(step => ({
      ...step,
      transactions: [],
      status: 'request_signature',
    })),
  }

  getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
    ...old,
    // Replace all existing groups with just the new one
    groups: { [id]: newGroup },
  }))
}

export const updateGroupWithTransaction = (transactionId: string, transaction: Transaction) => {
  debugLog('🔄 Updating group transaction:', {
    id: transactionId,
    title: transaction.title,
    status: transaction.status,
  })

  const transactionWithId = {
    ...transaction,
    id: transactionId,
  }

  getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, oldData => {
    if (!oldData?.groups) return oldData

    const updatedGroups = { ...oldData.groups }
    const activeGroup = Object.entries(updatedGroups).sort(([, a], [, b]) => b.timestamp - a.timestamp)[0]

    if (!activeGroup) return oldData

    const [groupId, group] = activeGroup
    const newSteps = [...group.steps]

    // 1. Check if this transaction ID already exists in any step
    const existingStepIndex = newSteps.findIndex(step => step.transactions[0]?.id === transactionId)

    if (existingStepIndex !== -1) {
      // Update existing step with this transaction
      newSteps[existingStepIndex] = {
        ...newSteps[existingStepIndex],
        description: transaction.description,
        transactions: [transactionWithId],
        status: transaction.status,
      }
      debugLog('📝 Updated existing step:', {
        stepIndex: existingStepIndex,
        transactionId,
      })
    } else {
      // First try to find an empty step with matching title
      const emptyStepIndex = newSteps.findIndex(
        step => step.title === transaction.title && step.transactions.length === 0,
      )

      // Combine conditions to avoid lonely if
      if (emptyStepIndex !== -1) {
        // Update the empty placeholder step
        newSteps[emptyStepIndex] = {
          ...newSteps[emptyStepIndex],
          description: transaction.description,
          transactions: [transactionWithId],
          status: transaction.status,
        }
        debugLog('📝 Filled empty step:', {
          stepIndex: emptyStepIndex,
          transactionId,
        })
      } else if (transactionWithId) {
        const currentStepIndex = newSteps.findIndex(step => step.status !== 'confirmed')
        const insertIndex = currentStepIndex === -1 ? newSteps.length : currentStepIndex

        const newStep = {
          title: transaction.title,
          description: transaction.description,
          transactions: [transactionWithId],
          status: transaction.status,
        }

        newSteps.splice(insertIndex, 0, newStep)
        debugLog('📝 Created new step:', {
          insertIndex,
          transactionId,
          title: transaction.title,
        })
      }
    }

    updatedGroups[groupId] = {
      ...group,
      steps: newSteps,
      status: getGroupStatus(newSteps),
      timestamp: Date.now(),
    }

    return {
      ...oldData,
      groups: updatedGroups,
    }
  })

  // Handle removal if needed
  if (
    transaction.status === 'failed' ||
    transaction.status === 'error' ||
    transaction.status === 'signature_rejected'
  ) {
    debugLog('❌ Removing group due to transaction failure:', {
      status: transaction.status,
      title: transaction.title,
    })

    setTimeout(() => {
      getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, currentData => ({
        ...currentData,
        groups: {},
      }))
    }, 200) // 200ms
  }

  // Check for completed groups
  getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, currentData => {
    if (!currentData?.groups) return currentData

    const updatedGroups = { ...currentData.groups }

    Object.entries(updatedGroups).forEach(([groupId, group]) => {
      const allStepsConfirmed = group.steps.every(step => step.status === 'confirmed')
      if (allStepsConfirmed) {
        debugLog('🎉 All steps confirmed, group will be removed shortly:', { groupId })
        setTimeout(() => {
          getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, latestData => ({
            ...latestData,
            groups: Object.entries(latestData?.groups || {}).reduce(
              (acc, [key, value]) => {
                if (key !== groupId) {
                  acc[key] = value
                }
                return acc
              },
              {} as Record<string, TransactionGroup>,
            ),
          }))
        }, 200) // 200ms
      }
    })

    return currentData
  })
}

// Helper to find which group a transaction belongs to
export const findTransactionGroup = (transactionTitle: string) => {
  for (const [key, group] of activeGroups.entries()) {
    if (group.steps.some(t => t.title === transactionTitle)) {
      return {
        group,
        key,
        stepIndex: group.steps.findIndex(t => t.title === transactionTitle),
      }
    }
  }
  return null
}

export const clearAllTransactionGroups = () => {
  getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, currentData => ({
    ...currentData,
    groups: {},
  }))
}
