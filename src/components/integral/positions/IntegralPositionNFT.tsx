'use client'

import { ExternalLink } from 'lucide-react'
import Image from 'next/image'
import React, { useState } from 'react'
import { useChainId } from 'wagmi'

import CONTRACTS, { ContractName } from '@/config/contracts'
import { cn } from '@/lib/utils'

interface IntegralPositionNFTProps {
  positionId: number
  size?: number
  className?: string
}

export default function IntegralPositionNFT({ positionId, size = 100, className }: IntegralPositionNFTProps) {
  const chainId = useChainId()
  const [imageError, setImageError] = useState(false)

  // Generate NFT metadata URI (placeholder - actual implementation would fetch from contract)
  const nftImageUrl = `https://nft.algebra.finance/position/${chainId}/${positionId}.svg`

  // OpenSea link (for TAC testnet)
  const openSeaUrl = `https://testnets.opensea.io/assets/tac/${CONTRACTS[ContractName.AlgebraIntegralPositionManager][chainId]}/${positionId}`

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-lg bg-gradient-to-br from-primary-500/20 to-primary-700/20',
        className,
      )}
      style={{ width: size, height: size }}
    >
      {!imageError ? (
        <Image
          src={nftImageUrl}
          alt={`Position #${positionId}`}
          width={size}
          height={size}
          className='h-full w-full object-cover'
          onError={() => setImageError(true)}
        />
      ) : (
        // Fallback: Generate a simple visual representation
        <div className='flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700'>
          <div className='text-center'>
            <p className='text-xs font-bold text-white opacity-80'>Position</p>
            <p className='text-lg font-bold text-white'>#{positionId}</p>
          </div>
        </div>
      )}

      {/* Hover overlay with OpenSea link */}
      <div className='absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100'>
        <a
          href={openSeaUrl}
          target='_blank'
          rel='noopener noreferrer'
          className='flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition-colors hover:bg-white/20'
          onClick={e => e.stopPropagation()}
        >
          <ExternalLink size={14} />
          <span>OpenSea</span>
        </a>
      </div>
    </div>
  )
}
