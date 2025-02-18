const abi = [
  {
    inputs: [
      {
        components: [
          { internalType: 'address', name: 'bribe', type: 'address' },
          { internalType: 'address', name: 'rewardToken', type: 'address' },
          { internalType: 'uint256', name: 'amount', type: 'uint256' },
        ],
        internalType: 'struct BulkBribePlacer.BribePlacement[]',
        name: 'bribePlacements',
        type: 'tuple[]',
      },
    ],
    name: 'bulkApproveAndNotify',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const

export default abi
