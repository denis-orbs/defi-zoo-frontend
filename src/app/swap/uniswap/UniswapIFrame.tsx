import React from 'react'
import { useChainId, useChains } from 'wagmi'

export default function UniswapIFrame() {
  const chains = useChains()
  const chainId = useChainId()
  const currentChain = chains.find(chain => chain.id === chainId)
  const chain = currentChain?.name.toLowerCase() || 'unichain'
  const inputToken = 'NATIVE'
  const outputToken = '0x9151434b16b9763660705744891fA906F660EcC5' // TODO: Change for protocol token

  return (
    <div className='flex w-full justify-center'>
      <iframe
        // eslint-disable-next-line max-len
        src={`https://app.uniswap.org/swap?inputCurrency=${inputToken}&outputCurrency=${outputToken}&chain=${chain}`}
        className='m-auto h-[650px] w-[375px] rounded-xl bg-neutral-900 lg:w-[480px]'
        title='Onramper Widget'
        allow='accelerometer; autoplay; camera; gyroscope; payment'
      />
    </div>
  )
}
