'use client'

import Script from 'next/script'

import { useProject } from '@/context/ProjectProvider'

const COOKIE3_VERSION = '0.11.24'
const COOKIE3_INTEGRITY = 'sha384-ihnQ09PGDbDPthGB3QoQ2Heg2RwQIDyWkHkqxMzq91RPeP8OmydAZbQLgAakAOfI'

export default function Cookie3Analytics() {
  const { currentProject } = useProject()

  return (
    <Script
      src={`https://cdn.markfi.xyz/scripts/analytics/${COOKIE3_VERSION}/cookie3.analytics.min.js`}
      integrity={COOKIE3_INTEGRITY}
      crossOrigin='anonymous'
      async
      strategy='lazyOnload'
      site-id={currentProject.cookie3SiteId}
    />
  )
}
