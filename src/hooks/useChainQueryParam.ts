import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useChainId, useSwitchChain } from 'wagmi'

import {
  getChainIdByName,
  getChainQueryName,
  isWrongNetwork,
  SUPPORTED_CHAIN_IDS,
  SupportedChainIds,
} from '@/config/chains'

export function useChainQueryParam() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()
  const [hasProcessedQuery, setHasProcessedQuery] = useState(false)
  const latestChainIdRef = useRef<number | null>(chainId ?? null)
  const handledQueryKeyRef = useRef<string | null>(null)

  const searchParamsString = searchParams.toString()

  useEffect(() => {
    latestChainIdRef.current = chainId ?? null
  }, [chainId])

  useEffect(() => {
    let isActive = true
    const currentQueryKey = searchParamsString

    if (handledQueryKeyRef.current === currentQueryKey) {
      if (isActive) {
        setHasProcessedQuery(true)
      }
      return () => {
        isActive = false
      }
    }

    const params = new URLSearchParams(currentQueryKey)
    const chainParam = params.get('chain')
    const chainIdParam = params.get('chainId')

    const finishProcessing = () => {
      if (isActive) {
        handledQueryKeyRef.current = currentQueryKey
        setHasProcessedQuery(true)
      }
    }

    // If neither param exists, mark as processed
    if (!chainParam && !chainIdParam) {
      finishProcessing()
      return () => {
        isActive = false
      }
    }

    let targetChainId: SupportedChainIds | null = null

    if (chainParam) {
      const resolvedChainId = getChainIdByName(chainParam)
      if (resolvedChainId !== null) {
        targetChainId = resolvedChainId
      }
    } else if (chainIdParam) {
      const parsedChainId = parseInt(chainIdParam, 10)
      if (!isNaN(parsedChainId) && SUPPORTED_CHAIN_IDS.includes(parsedChainId as SupportedChainIds)) {
        targetChainId = parsedChainId as SupportedChainIds
      }
    }

    if (!targetChainId) {
      finishProcessing()
      return () => {
        isActive = false
      }
    }

    const currentChainId = latestChainIdRef.current

    if (isWrongNetwork(targetChainId) || targetChainId === currentChainId) {
      finishProcessing()
      return () => {
        isActive = false
      }
    }

    if (!switchChain) {
      finishProcessing()
      return () => {
        isActive = false
      }
    }

    const switchToTargetChain = async () => {
      try {
        await switchChain({ chainId: targetChainId! })
      } catch (error) {
        console.error('Failed to switch chain:', error)
      } finally {
        finishProcessing()
      }
    }

    switchToTargetChain()

    return () => {
      isActive = false
    }
  }, [searchParamsString, switchChain])

  useEffect(() => {
    if (!chainId || !hasProcessedQuery) return

    if (!SUPPORTED_CHAIN_IDS.includes(chainId as SupportedChainIds)) {
      return
    }

    const normalizedChainName = getChainQueryName(chainId as SupportedChainIds)
    const params = new URLSearchParams(searchParamsString)
    const currentChainParam = params.get('chain')?.toLowerCase()
    const currentChainIdParam = params.get('chainId')

    if (currentChainParam === normalizedChainName && !currentChainIdParam) {
      return
    }

    const nextParams = new URLSearchParams(searchParamsString)
    nextParams.set('chain', normalizedChainName)
    nextParams.delete('chainId')

    const queryString = nextParams.toString()
    const nextUrl = queryString ? `${pathname}?${queryString}` : pathname

    router.replace(nextUrl, { scroll: false })
  }, [chainId, hasProcessedQuery, pathname, router, searchParamsString])
}
