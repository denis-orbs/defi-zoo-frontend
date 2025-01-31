/* eslint-disable unused-imports/no-unused-vars */
/* eslint-disable no-shadow */

// Note: This file contains lint errors (shadowed enum names and unused enum values)
// that are not critical to the functionality of the code. The enum values are used by other files in the SDK.

import JSBI from 'jsbi'

// exports for external consumption
export type BigintIsh = JSBI | string | number

export enum TradeType {
  EXACT_INPUT,
  EXACT_OUTPUT,
}

export enum Rounding {
  ROUND_DOWN,
  ROUND_HALF_UP,
  ROUND_UP,
}

export const MaxUint256 = JSBI.BigInt('0xffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff')
