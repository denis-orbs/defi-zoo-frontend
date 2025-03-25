const abi = [
  {
    inputs: [
      { internalType: 'address', name: '_clearance', type: 'address' },
      { internalType: 'address', name: '_owner', type: 'address' },
    ],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  { inputs: [], name: 'ReentrancyGuardReentrantCall', type: 'error' },
  {
    inputs: [],
    name: 'clearance',
    outputs: [{ internalType: 'contract IClearing', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'uint256', name: 'deposit0', type: 'uint256' },
      { internalType: 'uint256', name: 'deposit1', type: 'uint256' },
      { internalType: 'address', name: 'to', type: 'address' },
      { internalType: 'address', name: 'pos', type: 'address' },
      { internalType: 'uint256', name: 'maxSlippage', type: 'uint256' },
    ],
    name: 'deposit',
    outputs: [
      { internalType: 'uint256', name: 'shares', type: 'uint256' },
      { internalType: 'uint256', name: 'actualDeposit0', type: 'uint256' },
      { internalType: 'uint256', name: 'actualDeposit1', type: 'uint256' },
    ],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'pos', type: 'address' },
      { internalType: 'address', name: 'token', type: 'address' },
      { internalType: 'uint256', name: '_deposit', type: 'uint256' },
    ],
    name: 'getDepositAmount',
    outputs: [
      { internalType: 'uint256', name: 'amountStart', type: 'uint256' },
      { internalType: 'uint256', name: 'amountEnd', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'pos', type: 'address' },
      { internalType: 'uint256', name: 'shares', type: 'uint256' },
      { internalType: 'uint256', name: 'maxSlippage', type: 'uint256' },
    ],
    name: 'getOutMinForShares',
    outputs: [{ internalType: 'uint256[2][]', name: 'outMin', type: 'uint256[2][]' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'owner',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'newClearance', type: 'address' }],
    name: 'transferClearance',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'recipient', type: 'address' }],
    name: 'transferETH',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'newOwner', type: 'address' }],
    name: 'transferOwnership',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'pos', type: 'address' }],
    name: 'zeroBurn',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  { stateMutability: 'payable', type: 'receive' },
] as const

export default abi
