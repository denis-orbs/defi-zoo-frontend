'use client'

import React from 'react'

import { useProject } from '@/context/ProjectProvider'

function Bridge() {
  const { currentColors } = useProject()

  const iframeConfig = {
    integratorId: 'squid-widget-studio',
    theme: {
      borderRadius: {
        'button-lg-primary': '3.75rem',
        'button-lg-secondary': '3.75rem',
        'button-lg-tertiary': '3.75rem',
        'button-md-primary': '1.25rem',
        'button-md-secondary': '1.25rem',
        'button-md-tertiary': '1.25rem',
        'button-sm-primary': '1.25rem',
        'button-sm-secondary': '1.25rem',
        'button-sm-tertiary': '1.25rem',
        container: '1.875rem',
        input: '9999px',
        'menu-sm': '0.9375rem',
        'menu-lg': '1.25rem',
        modal: '1.875rem',
      },
      fontSize: {
        caption: '0.875rem',
        'body-small': '1.14375rem',
        'body-medium': '1.40625rem',
        'body-large': '1.75625rem',
        'heading-small': '2.1875rem',
        'heading-medium': '3.08125rem',
        'heading-large': '4.40625rem',
      },
      fontWeight: {
        caption: '400',
        'body-small': '400',
        'body-medium': '400',
        'body-large': '400',
        'heading-small': '400',
        'heading-medium': '400',
        'heading-large': '400',
      },
      fontFamily: {
        'squid-main': 'Geist, sans-serif',
      },
      color: {
        // Base greys
        'grey-100': currentColors.neutral[50],
        'grey-200': currentColors.neutral[200],
        'grey-300': currentColors.neutral[300],
        'grey-400': currentColors.neutral[400],
        'grey-500': currentColors.neutral[500],
        'grey-600': currentColors.neutral[600],
        'grey-700': currentColors.neutral[700],
        'grey-800': currentColors.neutral[800],
        'grey-900': currentColors.neutral[900],

        // Primary colors
        'royal-300': currentColors.primary[300],
        'royal-400': currentColors.primary[400],
        'royal-500': currentColors.primary[500],
        'royal-600': currentColors.primary[600],
        'royal-700': currentColors.primary[700],

        // Status colors
        'status-positive': currentColors.success[500],
        'status-negative': currentColors.error[500],
        'status-partial': currentColors.warn[500],
        'highlight-700': currentColors.focus,

        // Animation colors
        'animation-bg': currentColors.primary[500],
        'animation-text': currentColors.neutral[50],

        // Button colors - Large
        'button-lg-primary-bg': currentColors.primary[500],
        'button-lg-primary-text': currentColors.neutral[50],
        'button-lg-secondary-bg': currentColors.neutral[50],
        'button-lg-secondary-text': currentColors.neutral[800],
        'button-lg-tertiary-bg': currentColors.neutral[800],
        'button-lg-tertiary-text': currentColors.neutral[300],

        // Button colors - Medium
        'button-md-primary-bg': currentColors.primary[500],
        'button-md-primary-text': currentColors.neutral[50],
        'button-md-secondary-bg': currentColors.neutral[50],
        'button-md-secondary-text': currentColors.neutral[800],
        'button-md-tertiary-bg': currentColors.neutral[800],
        'button-md-tertiary-text': currentColors.neutral[300],

        // Button colors - Small
        'button-sm-primary-bg': currentColors.primary[500],
        'button-sm-primary-text': currentColors.neutral[50],
        'button-sm-secondary-bg': currentColors.neutral[50],
        'button-sm-secondary-text': currentColors.neutral[800],
        'button-sm-tertiary-bg': currentColors.neutral[800],
        'button-sm-tertiary-text': currentColors.neutral[300],

        // Input colors
        'input-bg': currentColors.neutral[950],
        'input-placeholder': currentColors.neutral[600],
        'input-text': currentColors.neutral[300],
        'input-selection': currentColors.neutral[300],

        // Menu colors
        'menu-bg': `${currentColors.neutral[950]}A8`,
        'menu-text': `${currentColors.neutral[50]}A8`,
        'menu-backdrop': `${currentColors.neutral[50]}1A`,
        'modal-backdrop': `${currentColors.neutral[950]}54`,
      },
    },
    boxShadow: {
      container: '0px 2px 4px 0px rgba(0, 0, 0, 0.20), 0px 5px 50px -1px rgba(0, 0, 0, 0.33)',
    },
    themeType: 'dark',
    apiUrl: 'https://v2.api.squidrouter.com',
    priceImpactWarnings: {
      warning: 3,
      critical: 5,
    },
    initialAssets: {},
    loadPreviousStateFromLocalStorage: true,
  }

  return (
    <div className='flex h-screen w-full items-center justify-center p-4'>
      <iframe
        src={`https://studio.squidrouter.com/iframe?config=${encodeURIComponent(JSON.stringify(iframeConfig))}`}
        className='h-[700px] w-[540px] rounded-[1.875rem]'
        title='Squid Bridge'
      />
    </div>
  )
}

export default Bridge
