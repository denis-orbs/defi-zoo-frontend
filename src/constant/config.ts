import { projects } from '@/theme/projectConfigs'
import { getActiveTheme } from '@/theme/utils'

export const getSiteConfig = () => {
  const project = projects[getActiveTheme()]

  return {
    title: project.title,
    description: project.homeContent.heroText,
    url: project.branding.appUrl,
    // TODO: Add themes
    tcBanner:
      'https://thena-image-resource.s3.amazonaws.com/0xd1e64c84854bef43dd68296e55369bfd0465e46d/Screenshot%202024-05-08%20at%208.25.40%20PM.png',
    thenaCover: 'https://thena-image-resource.s3.eu-west-3.amazonaws.com/cover.png',
  }
}

// For static contexts or SSR, provide a default export
export const siteConfig = getSiteConfig()
