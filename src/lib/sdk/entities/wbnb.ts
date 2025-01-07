import { WRAPPED_NATIVE } from '@/config/tokens'

import { Token } from './token'

/**
 * Known WBNB implementation addresses, used in our implementation of Ether#wrapped
 */
// TODO: Change from wbnb to wrapped native
export const WBNB: { [chainId: number]: Token } = Object.entries(WRAPPED_NATIVE).reduce(
  (acc, [chainId, token]) => ({
    ...acc,
    [chainId]: new Token(Number(chainId), token.address, token.decimals, token.symbol, token.name),
  }),
  {},
)
