import { linea, zircuit } from 'viem/chains'

import { Token } from './token'

/**
 * Known WBNB implementation addresses, used in our implementation of Ether#wrapped
 */
export const WBNB: { [chainId: number]: Token } = {
  [linea.id]: new Token(linea.id, '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f', 18, 'WETH', 'Wrapped ETH'),
  [zircuit.id]: new Token(zircuit.id, '0x4200000000000000000000000000000000000006', 18, 'WETH', 'Wrapped ETH'),
}
