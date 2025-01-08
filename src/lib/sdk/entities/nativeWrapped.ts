import { WRAPPED_NATIVE } from '@/config/tokens'

import { Token } from './token'

export const NATIVE_WRAPPED: { [chainId: number]: Token } = Object.entries(WRAPPED_NATIVE).reduce(
  (acc, [chainId, token]) => ({
    ...acc,
    [chainId]: new Token(Number(chainId), token.address, token.decimals, token.symbol, token.name),
  }),
  {},
)
