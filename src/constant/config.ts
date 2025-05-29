import { getActiveProject } from '@/config/utils'

export const getSiteConfig = () => {
  const project = getActiveProject()

  return {
    title: project.title,
    description: project.homeContent.metadataDescription,
    url: project.branding.appUrl,
    branding: project.branding,
    gtag: project.socials.gtag,
    adroll: project.adroll,
  }
}

// For static contexts or SSR, provide a default export
export const siteConfig = getSiteConfig()
