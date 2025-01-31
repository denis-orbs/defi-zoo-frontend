import { CONTRACTS } from '@/config'

export const POOL_DEPLOYER_ADDRESSES = CONTRACTS.poolDeployer
export const POOL_INIT_CODE_HASHES = CONTRACTS.poolInitCodeHash

export const ADDRESS_ZERO = '0x0000000000000000000000000000000000000000'

/**
 * The default factory enabled fee amounts, denominated in hundredths of bips.
 */
export enum FeeAmount {
  LOWEST = 100,
  LOW = 500,
  MEDIUM = 3000,
  HIGH = 10000,
}

/**
 * The default factory tick spacings by fee amount.
 */
export const TICK_SPACING: number = 60
