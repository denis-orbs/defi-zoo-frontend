'use client'

import { createContext, useContext, useEffect, useMemo } from 'react'
import { useChainId } from 'wagmi'

import { colorThemes } from '@/config/colors'
import { projects } from '@/config/projectConfigs'
import { ProjectConfig, SUPPORTED_CHAIN_IDS, SupportedChainIds, ThemeColors } from '@/config/types'

interface ProjectContextType {
  // Current colors should only be used when you cant update the color of an element with tailwind.
  currentColors: ThemeColors
  currentProject: ProjectConfig
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined)

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const chainId = useChainId() as SupportedChainIds
  console.log(chainId)

  useEffect(() => {
    document.documentElement.classList.remove(...SUPPORTED_CHAIN_IDS.map(id => `theme-${id}`))
    document.documentElement.classList.add(`theme-${chainId}`)
  }, [chainId])

  const value = useMemo(
    () => ({
      currentColors: colorThemes[chainId],
      currentProject: projects[chainId],
    }),
    [chainId],
  )

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
}

export function useProject() {
  const context = useContext(ProjectContext)
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider')
  }
  return context
}
