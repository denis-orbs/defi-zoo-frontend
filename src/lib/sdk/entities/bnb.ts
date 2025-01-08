/* eslint-disable no-use-before-define */

// Note: This file contains a lint error (use-before-define)
// that is not critical to the functionality of the code.

import invariant from 'tiny-invariant'

import { NATIVE_CURRENCY } from '@/config/tokens'

import { Currency } from './currency'
import { NativeCurrency } from './nativeCurrency'
import { NATIVE_WRAPPED } from './nativeWrapped'
import { Token } from './token'

export class NATIVE extends NativeCurrency {
  private static _etherCache: { [chainId: number]: NATIVE } = {}

  protected constructor(chainId: number) {
    super(chainId, 18, NATIVE_CURRENCY[chainId].symbol, NATIVE_CURRENCY[chainId].name)
  }

  public get wrapped(): Token {
    const wNative = NATIVE_WRAPPED[this.chainId]
    invariant(!!wNative, 'WRAPPED')
    return wNative
  }

  public static onChain(chainId: number): NATIVE {
    return this._etherCache[chainId] ?? (this._etherCache[chainId] = new NATIVE(chainId))
  }

  public equals(other: Currency): boolean {
    return other.isNative && other.chainId === this.chainId
  }
}
