import { useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { useEffect, useState } from 'react'
import { maxUint256, parseUnits } from 'viem'
import { useAccount } from 'wagmi'

import { useApproveToken, useCheckTokenAllowance } from '@/state/assets/hooks'
import type { Asset } from '@/state/assets/types'
import { writeAndWatchContract } from '@/state/transactions'

interface TokenConverterProps {
  protocolToken: Asset
  optionsToken: Asset
  bribeToken: Asset
}

interface Step {
  id: string
  title: string
  description: string
  condition?: () => boolean
}

export function TokenConverter({ protocolToken, optionsToken, bribeToken }: TokenConverterProps) {
  const queryClient = useQueryClient()
  const { address: userAddress } = useAccount()
  const [mintAmount, setMintAmount] = useState('')
  const [txStatus, setTxStatus] = useState<Record<string, string>>({})
  const [skipProtocolConversion, setSkipProtocolConversion] = useState(false)

  const { mutateAsync: approveProtocol } = useApproveToken()
  const { data: protocolAllowance, isLoading: isCheckingProtocolAllowance } = useCheckTokenAllowance({
    tokenAddress: protocolToken?.address,
    spender: optionsToken?.address,
    amount: mintAmount || '0',
  })
  const isProtocolApproved = protocolAllowance === true

  const { mutateAsync: approveOptions } = useApproveToken()
  const { data: optionsAllowance, isLoading: isCheckingOptionsAllowance } = useCheckTokenAllowance({
    tokenAddress: optionsToken?.address,
    spender: bribeToken?.address,
    amount: mintAmount || '0',
  })
  const isOptionsApproved = optionsAllowance === true

  const steps: Step[] = [
    {
      id: 'protocol_approve',
      title: 'Approve Protocol',
      description: 'Approve Protocol tokens',
      condition: () => !isProtocolApproved,
    },
    {
      id: 'protocol_convert',
      title: 'Protocol → Options',
      description: 'Convert Protocol to Options tokens',
    },
    {
      id: 'options_approve',
      title: 'Approve Options',
      description: 'Approve Options tokens',
      condition: () => !isOptionsApproved,
    },
    {
      id: 'options_convert',
      title: 'Options → Bribe',
      description: 'Convert Options to Bribe tokens',
    },
  ]

  const handleMint = async () => {
    if (!protocolToken || !optionsToken || !bribeToken || !userAddress) return

    const refreshBalances = async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['userBalances'] }),
        queryClient.invalidateQueries({ queryKey: ['assets'] }),
        queryClient.invalidateQueries({ queryKey: ['protocolToken'] }),
        queryClient.invalidateQueries({ queryKey: ['optionsToken'] }),
        queryClient.invalidateQueries({ queryKey: ['bribeToken'] }),
        queryClient.invalidateQueries({ queryKey: ['checkTokenAllowance'] }),
      ])
    }

    try {
      const amount = parseUnits(mintAmount, skipProtocolConversion ? optionsToken.decimals : protocolToken.decimals)

      if (!skipProtocolConversion) {
        // Step 1: Protocol Approval (if needed)
        if (!isProtocolApproved) {
          setTxStatus({ protocol_approve: 'pending' })
          try {
            await approveProtocol({
              tokenAddress: protocolToken.address,
              spender: optionsToken.address,
              amount: maxUint256.toString(),
              symbol: protocolToken.symbol,
            })
            setTxStatus(prev => ({ ...prev, protocol_approve: 'success' }))
          } catch (err) {
            setTxStatus({})
            throw err
          }
        }

        // Step 2: Protocol -> Options
        setTxStatus(prev => ({ ...prev, protocol_convert: 'pending' }))
        try {
          const receipt = await writeAndWatchContract({
            address: optionsToken.address,
            abi: [
              {
                inputs: [
                  { name: '_to', type: 'address' },
                  { name: '_amount', type: 'uint256' },
                ],
                name: 'mint',
                outputs: [],
                stateMutability: 'nonpayable',
                type: 'function',
              },
            ],
            functionName: 'mint',
            args: [userAddress.toLowerCase(), amount],
            title: `Convert to ${optionsToken.symbol}`,
            description: `Converting ${mintAmount} ${protocolToken.symbol} to ${optionsToken.symbol}`,
          })

          if ((receipt as { status: string }).status === 'success') {
            await refreshBalances()
            setTxStatus(prev => ({ ...prev, protocol_convert: 'success' }))
          } else {
            setTxStatus({})
            throw new Error('Transaction failed')
          }
        } catch (err) {
          setTxStatus({})
          throw err
        }
      }

      // Step 3: Options Approval (if needed)
      if (!isOptionsApproved) {
        setTxStatus(prev => ({ ...prev, options_approve: 'pending' }))
        try {
          await approveOptions({
            tokenAddress: optionsToken.address,
            spender: bribeToken.address,
            amount: maxUint256.toString(),
            symbol: optionsToken.symbol,
          })
          setTxStatus(prev => ({ ...prev, options_approve: 'success' }))
        } catch (err) {
          setTxStatus({})
          throw err
        }
      }

      // Step 4: Options -> Bribe
      setTxStatus(prev => ({ ...prev, options_convert: 'pending' }))
      try {
        const receipt = await writeAndWatchContract({
          address: bribeToken.address,
          abi: [
            {
              inputs: [
                { name: '_to', type: 'address' },
                { name: '_amount', type: 'uint256' },
              ],
              name: 'mint',
              outputs: [],
              stateMutability: 'nonpayable',
              type: 'function',
            },
          ],
          functionName: 'mint',
          args: [userAddress.toLowerCase(), amount],
          title: `Convert to ${bribeToken.symbol}`,
          description: `Converting ${mintAmount} ${optionsToken.symbol} to ${bribeToken.symbol}`,
        })

        if ((receipt as { status: string }).status === 'success') {
          await refreshBalances()
          setTxStatus(prev => ({ ...prev, options_convert: 'success' }))
          setMintAmount('')
        } else {
          setTxStatus({})
          throw new Error('Transaction failed')
        }
      } catch (err) {
        setTxStatus({})
        throw err
      }
    } catch (err) {
      console.error('Mint error:', err)
      setTxStatus({}) // Reset all statuses on any error
      throw err
    }
  }

  const formatBalance = (token: Asset) => {
    if (!token.balance) return '0'
    return token.balance.dividedBy(new BigNumber(10).pow(token.decimals)).toString()
  }

  const checkBalance = (amount: string, token: Asset) => {
    if (!token.balance) return false
    const tokenAmount = new BigNumber(amount)
    const balance = token.balance.dividedBy(new BigNumber(10).pow(token.decimals))
    return tokenAmount.isLessThanOrEqualTo(balance)
  }

  useEffect(() => {
    if (mintAmount) {
      queryClient.invalidateQueries({ queryKey: ['checkTokenAllowance'] })
    }
  }, [mintAmount, queryClient])

  return (
    <div className='rounded-lg bg-neutral-800 p-6'>
      <h2 className='mb-4 text-xl text-neutral-50'>Protocol → Bribe Conversion</h2>

      {/* Stepper */}
      <div className='mb-6 flex items-center justify-center'>
        {steps
          .filter(step => !step.condition || step.condition())
          .map((step, index, filteredSteps) => (
            <div key={step.id} className='flex items-center'>
              <div
                className={`flex flex-col items-center ${
                  txStatus[step.id] === 'success'
                    ? 'text-success-500'
                    : txStatus[step.id] === 'pending'
                      ? 'text-primary-500'
                      : txStatus[step.id] === 'failed'
                        ? 'text-error-500'
                        : 'text-neutral-500'
                }`}
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                    txStatus[step.id] === 'success'
                      ? 'border-success-500 bg-success-500'
                      : txStatus[step.id] === 'pending'
                        ? 'border-primary-500 bg-primary-500'
                        : txStatus[step.id] === 'failed'
                          ? 'border-error-500 bg-error-500'
                          : 'border-neutral-500'
                  }`}
                >
                  {txStatus[step.id] === 'success' ? '✓' : index + 1}
                </div>
                <span className='mt-2 text-sm'>{step.title}</span>
              </div>
              {index < filteredSteps.length - 1 && <div className='mx-4 h-0.5 w-16 bg-neutral-500' />}
            </div>
          ))}
      </div>

      <div className='space-y-4'>
        <div className='mb-4 flex items-center space-x-4'>
          <label className='flex items-center space-x-2 text-sm text-neutral-200'>
            <input
              type='checkbox'
              checked={skipProtocolConversion}
              onChange={e => setSkipProtocolConversion(e.target.checked)}
              className='rounded bg-neutral-900'
            />
            <span>Skip Protocol → Options (Only convert Options → Bribe)</span>
          </label>
        </div>

        <div className='flex items-center space-x-4'>
          <input
            type='number'
            value={mintAmount}
            onChange={e => setMintAmount(e.target.value)}
            placeholder={skipProtocolConversion ? 'Options amount to convert' : 'Amount to convert'}
            className='flex-1 rounded-lg bg-neutral-900 px-3 py-2 text-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500'
          />
          <button
            type='button'
            onClick={handleMint}
            disabled={
              !mintAmount ||
              mintAmount === '0' ||
              isCheckingProtocolAllowance ||
              isCheckingOptionsAllowance ||
              Object.values(txStatus).some(status => status === 'pending') ||
              (!skipProtocolConversion && !checkBalance(mintAmount, protocolToken)) ||
              (skipProtocolConversion && !checkBalance(mintAmount, optionsToken))
            }
            className='rounded-lg bg-primary-600 px-4 py-2 text-buttonText hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50'
          >
            {Object.values(txStatus).some(status => status === 'pending')
              ? 'Converting...'
              : skipProtocolConversion
                ? 'Convert Options to Bribe'
                : 'Convert Protocol to Bribe'}
          </button>
        </div>
        <div className='space-y-2 text-sm text-neutral-400'>
          {protocolToken && (
            <div>
              Protocol Balance: {formatBalance(protocolToken)} {protocolToken.symbol}
            </div>
          )}
          {optionsToken && (
            <div>
              Options Balance: {formatBalance(optionsToken)} {optionsToken.symbol}
            </div>
          )}
          {bribeToken && (
            <div>
              Bribe Balance: {formatBalance(bribeToken)} {bribeToken.symbol}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
