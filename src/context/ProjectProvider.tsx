'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAccount, useChainId } from 'wagmi'

import NetworkSwitchModal from '@/components/modal/NetworkSwitchModal'
import {
  colorThemes,
  defaultChainId,
  FeatureFlag,
  isDefiZoo,
  ProjectConfig,
  projectContent,
  SUPPORTED_CHAIN_IDS,
  SupportedChainIds,
  ThemeColors,
} from '@/config'
import FEATURE_FLAGS from '@/config/featureFlag'
import { useChainQueryParam } from '@/hooks/useChainQueryParam'

interface ProjectContextType {
  // Current colors should only be used when you cant update the color of an element with tailwind.
  currentColors: ThemeColors
  currentProject: ProjectConfig
  currentFeatures: Partial<Record<FeatureFlag, boolean>>
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined)

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const chainId = useChainId() as SupportedChainIds
  const { chainId: accountChainId } = useAccount()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const pathname = usePathname()

  // Add chain query param handling
  useChainQueryParam()

  const allowedChains = isDefiZoo ? SUPPORTED_CHAIN_IDS : [defaultChainId]
  const chainIdToCheck = accountChainId ?? chainId
  const shouldShowModal = pathname !== '/bridge' && !allowedChains.includes(chainIdToCheck as SupportedChainIds)

  useEffect(() => {
    setIsModalOpen(shouldShowModal)
  }, [shouldShowModal])

  useEffect(() => {
    if (pathname !== '/bridge') {
      document.documentElement.classList.remove(...SUPPORTED_CHAIN_IDS.map(id => `theme-${id}`))
      document.documentElement.classList.add(`theme-${chainId}`)
    }
  }, [chainId, pathname])

  const value = useMemo(() => {
    if (pathname !== '/bridge') {
      return {
        currentColors: colorThemes[chainId],
        currentProject: projectContent[chainId],
        currentFeatures: FEATURE_FLAGS[chainId],
      }
    }
    return {
      currentColors: colorThemes[defaultChainId],
      currentProject: projectContent[defaultChainId],
      currentFeatures: FEATURE_FLAGS[defaultChainId],
    }
  }, [chainId, pathname])

  return (
    <ProjectContext.Provider value={value}>
      <NetworkSwitchModal isOpen={isModalOpen} closeModal={() => setIsModalOpen(false)} allowedChains={allowedChains} />
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const context = useContext(ProjectContext)
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider')
  }
  return context
}
