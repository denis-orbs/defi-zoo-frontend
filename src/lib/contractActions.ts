/* eslint-disable default-param-last */
import {
  multicall,
  readContract,
  sendTransaction,
  signTypedData,
  simulateContract,
  waitForTransactionReceipt,
  writeContract,
} from '@wagmi/core'
import { ContractFunctionParameters, SignTypedDataParameters } from 'viem'

import { SupportedChainIds } from '@/config'
import { EvmAddress, HexData, TxHash } from '@/types'
import { wagmiConfig } from '@/wallets/rainbowkit'

export const callMulti = async (contracts: ContractFunctionParameters[]) => {
  // TODO: figure out why typescript is throwing an excessively deep error
  // @ts-expect-error Type instantiation is excessively deep
  const res = await multicall(wagmiConfig, {
    contracts,
  })
  return res.map(ele => (ele.status === 'success' ? ele.result : null))
}

export const readCall = async (
  contract: ContractFunctionParameters,
  functionName: string,
  args = [],
  chainId: SupportedChainIds,
) => {
  console.log('readCall chainId:', chainId)
  console.log(contract)
  console.log(functionName)
  return await readContract(wagmiConfig, {
    ...contract,
    functionName,
    args,
    chainId,
  })
}

export const writeCall = async (
  contract: ContractFunctionParameters,
  functionName: string,
  args = [],
  value = 0n,
  chainId: SupportedChainIds,
) =>
  // @ts-ignore
  await writeContract(wagmiConfig, {
    ...contract,
    functionName,
    args,
    value,
    chainId,
  })

export const sendCall = async (to: EvmAddress, data: HexData, value = 0n, chainId: SupportedChainIds) =>
  await sendTransaction(wagmiConfig, {
    to,
    data,
    value,
    chainId,
  })

export const waitCall = async (hash: TxHash) =>
  await waitForTransactionReceipt(wagmiConfig, {
    hash,
  })

export const simulateCall = async (
  contract: ContractFunctionParameters,
  functionName: string,
  args = [],
  chainId: SupportedChainIds,
) => {
  const res = await simulateContract(wagmiConfig, {
    ...contract,
    functionName,
    args,
    chainId,
  })
  return res.result
}

export const signCall = async (data: SignTypedDataParameters) => await signTypedData(wagmiConfig, data)
