// SPDX-License-Identifier: MIT
// Auto-generated ABI constant for FlashRedeemer_UniswapV3
// Generated on: 2025-09-27T00:44:32.961Z

export const FLASHREDEEMER_UNISWAPV3_ABI = [
  {
    inputs: [
      {
        internalType: 'address',
        name: '_optionToken',
        type: 'address',
      },
      {
        internalType: 'address',
        name: '_flashPool',
        type: 'address',
      },
    ],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_InsufficientOutput',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_InvalidAmount',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_InvalidCallbackData',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_InvalidOptionToken',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_InvalidPool',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_InvalidRecipient',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_RedemptionFailed',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_SwapFailed',
    type: 'error',
  },
  {
    inputs: [],
    name: 'FlashRedeemer_Unauthorized',
    type: 'error',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'address',
        name: 'optionToken',
        type: 'address',
      },
      {
        indexed: true,
        internalType: 'address',
        name: 'recipient',
        type: 'address',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'amount',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'underlyingOut',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'profit',
        type: 'uint256',
      },
    ],
    name: 'FlashRedemptionExecuted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'address',
        name: 'optionToken',
        type: 'address',
      },
      {
        indexed: true,
        internalType: 'address',
        name: 'recipient',
        type: 'address',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'amount',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'string',
        name: 'reason',
        type: 'string',
      },
    ],
    name: 'FlashRedemptionFailed',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: 'address',
        name: 'recipient',
        type: 'address',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'underlyingAmount',
        type: 'uint256',
      },
      {
        indexed: false,
        internalType: 'uint256',
        name: 'paymentAmount',
        type: 'uint256',
      },
    ],
    name: 'ProfitDistributed',
    type: 'event',
  },
  {
    inputs: [
      {
        internalType: 'uint256',
        name: 'optionAmount',
        type: 'uint256',
      },
    ],
    name: 'estimateFlashRedemption',
    outputs: [
      {
        components: [
          {
            internalType: 'uint256',
            name: 'optionAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'paymentAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'underlyingReceived',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'flashLoanFee',
            type: 'uint256',
          },
        ],
        internalType: 'struct IFlashRedeemer.FlashRedemptionEstimation',
        name: 'estimation',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'flashPool',
    outputs: [
      {
        internalType: 'contract IUniswapV3Pool',
        name: '',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      {
        internalType: 'uint256',
        name: 'optionAmount',
        type: 'uint256',
      },
      {
        internalType: 'uint256',
        name: 'minUnderlyingOut',
        type: 'uint256',
      },
    ],
    name: 'flashRedeem',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'optionToken',
    outputs: [
      {
        internalType: 'contract IOptionTokenV3',
        name: '',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'paymentToken',
    outputs: [
      {
        internalType: 'contract IERC20',
        name: '',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      {
        components: [
          {
            internalType: 'address',
            name: 'optionToken',
            type: 'address',
          },
          {
            internalType: 'uint256',
            name: 'amount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'paymentAmount',
            type: 'uint256',
          },
          {
            internalType: 'uint256',
            name: 'minUnderlyingOut',
            type: 'uint256',
          },
          {
            internalType: 'address',
            name: 'recipient',
            type: 'address',
          },
          {
            internalType: 'address',
            name: 'caller',
            type: 'address',
          },
        ],
        internalType: 'struct FlashRedeemer_UniswapV3.FlashCallbackData',
        name: 'data',
        type: 'tuple',
      },
      {
        internalType: 'uint256',
        name: 'fee0',
        type: 'uint256',
      },
      {
        internalType: 'uint256',
        name: 'fee1',
        type: 'uint256',
      },
    ],
    name: 'self_executeFlashRedemption',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'swapPool',
    outputs: [
      {
        internalType: 'contract IUniswapV3Pool',
        name: '',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'underlyingToken',
    outputs: [
      {
        internalType: 'contract IERC20',
        name: '',
        type: 'address',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      {
        internalType: 'uint256',
        name: 'fee0',
        type: 'uint256',
      },
      {
        internalType: 'uint256',
        name: 'fee1',
        type: 'uint256',
      },
      {
        internalType: 'bytes',
        name: 'data',
        type: 'bytes',
      },
    ],
    name: 'uniswapV3FlashCallback',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      {
        internalType: 'int256',
        name: 'amount0Delta',
        type: 'int256',
      },
      {
        internalType: 'int256',
        name: 'amount1Delta',
        type: 'int256',
      },
      {
        internalType: 'bytes',
        name: 'data',
        type: 'bytes',
      },
    ],
    name: 'uniswapV3SwapCallback',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const

export type FlashRedeemer_UniswapV3ABI = typeof FLASHREDEEMER_UNISWAPV3_ABI
export default FLASHREDEEMER_UNISWAPV3_ABI
