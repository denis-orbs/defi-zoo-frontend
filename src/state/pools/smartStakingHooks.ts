import { useMutation } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'

import { useGaugeStake, useGaugeUnstake } from './hooks'
import { Pool } from './types'
import { usePreMiningStake, usePreMiningUnstake } from '../preMining/hooks'
import { PreMiningPool } from '../preMining/types'

/**
 * Smart staking hooks that handle both regular gauge staking and pre-mining staking
 * based on feature flags and pool types. These hooks were extracted to a separate file
 * to resolve circular dependency issues between the pools and preMining modules.
 *
 * The hooks automatically determine which staking/unstaking logic to use based on:
 * 1. Whether pre-mining is enabled via feature flag
 * 2. The type of pool being interacted with (regular Pool vs PreMiningPool)
 */

/**
 * Hook for smart staking that handles both regular gauge staking and pre-mining staking
 * @returns A mutation function that takes an object with:
 * - pool: The pool to stake in (either Pool or PreMiningPool)
 * - amount: The amount to stake (string or number)
 * @throws Error if pre-mining is enabled but the pool is not a pre-mining pool
 */
export function useSmartStake() {
  const chainId = useChainId()
  const isPreMiningEnabled = isFeatureEnabled(chainId, FeatureFlag.PreMining)

  const gaugeStakeMutation = useGaugeStake()
  const preMiningStakeMutation = usePreMiningStake()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string | number }) => {
      if (isPreMiningEnabled) {
        if ('pid' in pool) {
          return preMiningStakeMutation.mutateAsync({
            pool: pool as unknown as PreMiningPool,
            amount,
          })
        }
        throw new Error('Pre-mining is enabled but pool is not a pre-mining pool')
      } else {
        return gaugeStakeMutation.mutateAsync({
          pool,
          amount: Number(amount),
        })
      }
    },
  })
}

/**
 * Hook for smart unstaking that handles both regular gauge unstaking and pre-mining unstaking
 * @returns A mutation function that takes an object with:
 * - pool: The pool to unstake from (either Pool or PreMiningPool)
 * - amount: The amount to unstake (string or number)
 * @throws Error if pre-mining is enabled but the pool is not a pre-mining pool
 */
export function useSmartUnstake() {
  const chainId = useChainId()
  const isPreMiningEnabled = isFeatureEnabled(chainId, FeatureFlag.PreMining)

  const gaugeUnstakeMutation = useGaugeUnstake()
  const preMiningUnstakeMutation = usePreMiningUnstake()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string | number }) => {
      if (isPreMiningEnabled) {
        if ('pid' in pool) {
          return preMiningUnstakeMutation.mutateAsync({
            pool: pool as unknown as PreMiningPool,
            amount,
          })
        }
        throw new Error('Pre-mining is enabled but pool is not a pre-mining pool')
      } else {
        return gaugeUnstakeMutation.mutateAsync({
          pool,
          amount: Number(amount),
        })
      }
    },
  })
}
