import { parseUnits } from 'viem'
import { linea, tac, unichain, zircuit } from 'viem/chains'

import { tickToPrice } from '@/lib/fusion-sdk'
import { CurrencyAmount, JSBI, NATIVE, NATIVE_WRAPPED } from '@/lib/sdk'

// try to parse a user entered amount for a given token
export function tryParseAmount(value, currency) {
  if (!value || !currency) {
    return undefined
  }
  try {
    const typedValueParsed = parseUnits(value, currency.decimals).toString()
    if (typedValueParsed !== '0') {
      return CurrencyAmount.fromRawAmount(currency, JSBI.BigInt(typedValueParsed))
    }
  } catch (error) {
    // should fail if the user specifies too many decimal places of precision (or maybe exceed max uint?)
    console.debug(`Failed to parse input amount: "${value}"`, error)
  }
  // necessary for all paths to return a value
  return undefined
}

// TODO: gas estimate for this
// eslint-disable-next-line no-undef
const MIN_NATIVE_CURRENCY_FOR_GAS = BigInt(0) // JSBI.multiply(JSBI.BigInt(5), JSBI.exponentiate(JSBI.BigInt(10), JSBI.BigInt(15))) // .005
const GAS_BUFFER_BY_CHAIN = {
  [linea.id]: JSBI.multiply(JSBI.BigInt(1), JSBI.exponentiate(JSBI.BigInt(10), JSBI.BigInt(13))), // 0.00001
  [zircuit.id]: JSBI.multiply(JSBI.BigInt(1), JSBI.exponentiate(JSBI.BigInt(10), JSBI.BigInt(13))), // 0.00001
  [unichain.id]: JSBI.multiply(JSBI.BigInt(1), JSBI.exponentiate(JSBI.BigInt(10), JSBI.BigInt(11))), // 0.0000001
  [tac.id]: JSBI.multiply(JSBI.BigInt(150), JSBI.exponentiate(JSBI.BigInt(10), JSBI.BigInt(15))), // 0.15
}
/**
 * Given some token amount, return the max that can be spent of it
 * @param currencyAmount to return max of
 */
export function maxAmountSpend(currencyAmount) {
  if (!currencyAmount) return undefined
  const gasBuffer = GAS_BUFFER_BY_CHAIN[currencyAmount.currency.chainId] ?? MIN_NATIVE_CURRENCY_FOR_GAS
  if (currencyAmount.currency.isNative) {
    if (JSBI.greaterThan(currencyAmount.quotient, gasBuffer)) {
      return CurrencyAmount.fromRawAmount(currencyAmount.currency, JSBI.subtract(currencyAmount.quotient, gasBuffer))
    }
    return CurrencyAmount.fromRawAmount(currencyAmount.currency, JSBI.BigInt(0))
  }
  return currencyAmount
}

export function unwrappedToken(currency) {
  if (currency.isNative) return currency
  if (currency.equals(NATIVE_WRAPPED[currency.chainId])) return NATIVE.onChain(currency.chainId)
  return currency
}

export function isZero(hexNumberString) {
  return /^0x0*$/.test(hexNumberString)
}

export function getTickToPrice(baseToken, quoteToken, tick) {
  if (!baseToken || !quoteToken || typeof tick !== 'number') {
    return undefined
  }
  return tickToPrice(baseToken, quoteToken, tick)
}
