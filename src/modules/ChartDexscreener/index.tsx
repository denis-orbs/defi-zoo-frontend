'use client'

import { memo } from 'react'

import Box from '@/components/box'
import { useProject } from '@/context/ProjectProvider'
import { wrappedAddress } from '@/lib/utils'
import { Asset } from '@/state/assets'

function SwapChart({ asset0, asset1 }: { asset0: Asset; asset1: Asset }) {
  const token0Address = asset0 ? wrappedAddress(asset0) : null
  const token1Address = asset1 ? wrappedAddress(asset1) : null

  const { currentProject } = useProject()

  const dexscreenerUrl =
    token0Address && token1Address
      ? `https://dexscreener.com/${currentProject.dexscreener}/${token0Address}?embed=1&theme=dark&trades=0&info=0`
      : null

  return (
    <Box className='h-full w-full'>
      <iframe
        src={dexscreenerUrl}
        style={{
          width: '100%',
          height: '400px',
          border: 'none',
          borderRadius: '8px',
          backgroundColor: '#0a0a0a', // Darker background
        }}
        title='DexScreener Chart'
      />
    </Box>
  )
}

export default memo(SwapChart)
