'use client'

import { AuthCoreContextProvider, PromptSettingType } from '@particle-network/auth-core-modal'
import { NextIntlClientProvider } from 'next-intl'
import { useMemo } from 'react'
import { Provider } from 'react-redux'
import { ToastContainer, Zoom } from 'react-toastify'
import { SWRConfig } from 'swr'
import styles from 'tailwind.config'

import { SUPPORTED_CHAIN_IDS } from '@/config/types'
import { getActiveColors } from '@/config/utils'
import { LOCALES } from '@/constant'
import { AssetsContextProvider } from '@/context/assetsContext'
import { DibsRewarderContextProvider } from '@/context/dibsRewarderContext'
import { FusionsContextProvider } from '@/context/fusionsContext'
import { ManualsContextProvider } from '@/context/manualsContext'
import { PairsContextProvider } from '@/context/pairsContext'
import { ProjectProvider } from '@/context/ProjectProvider'
import { RewardsContextProvider } from '@/context/rewardsContext'
import { TCContextProvider } from '@/context/tcContext'
import { THEStoryContextProvider } from '@/context/THEStoryContext'
import { TitleNotiContextProvider } from '@/context/titleNotiContext'
import { TokensContextProvider } from '@/context/tokensContext'
import { VaultsContextProvider } from '@/context/vaultsContext'
import { VeTHEsContextProvider } from '@/context/veTHEsContext'
import enMessage from '@/lang/en.json'
import zhMessage from '@/lang/zh.json'
import { swrGCMiddleware } from '@/lib/swrMiddlewares'
import store from '@/state'
import { useLocaleSettings } from '@/state/settings/hooks'
import { ParticleProvider } from '@/wallets/rainbowkit'

function ContextProviders({ children }) {
  return (
    <ProjectProvider>
      <AssetsContextProvider>
        <VaultsContextProvider>
          <PairsContextProvider>
            <FusionsContextProvider>
              <ManualsContextProvider>
                <TokensContextProvider>
                  <VeTHEsContextProvider>
                    <RewardsContextProvider>
                      <DibsRewarderContextProvider>
                        <TitleNotiContextProvider>
                          <TCContextProvider>
                            <THEStoryContextProvider>{children}</THEStoryContextProvider>
                          </TCContextProvider>
                        </TitleNotiContextProvider>
                      </DibsRewarderContextProvider>
                    </RewardsContextProvider>
                  </VeTHEsContextProvider>
                </TokensContextProvider>
              </ManualsContextProvider>
            </FusionsContextProvider>
          </PairsContextProvider>
        </VaultsContextProvider>
      </AssetsContextProvider>
    </ProjectProvider>
  )
}

function IntlProvider({ children }) {
  const { locale } = useLocaleSettings()

  const messages = useMemo(() => (locale === LOCALES.en ? enMessage : zhMessage), [locale])
  return (
    <NextIntlClientProvider locale={locale} messages={messages} timeZone='America/Los_Angeles'>
      {children}
    </NextIntlClientProvider>
  )
}

export function Providers({ children }) {
  const currentActiveColors = getActiveColors()
  return (
    <AuthCoreContextProvider
      options={{
        projectId: process.env.NEXT_PUBLIC_PARTICLE_PROJECT_ID,
        clientKey: process.env.NEXT_PUBLIC_PARTICLE_CLIENT_KEY,
        appId: process.env.NEXT_PUBLIC_PARTICLE_APP_ID,
        themeType: 'dark',
        fiatCoin: 'USD',
        language: 'en',
        customStyle: {
          logo: styles.logoUri,
          projectName: styles.projectTitle,
          primaryBtnBorderRadius: '8px',
          modalBorderRadius: '12px',
          cardBorderRadius: '12px',
          fontFamily: 'Inter',
          zIndex: 2147483647,
          theme: {
            dark: {
              primaryBtnColor: currentActiveColors.neutral[50],
              primaryBtnBackgroundColor: currentActiveColors.primary[600],
              secondaryBtnColor: currentActiveColors.neutral[200],
              secondaryBtnBackgroundColor: currentActiveColors.neutral[700],
              textColor: currentActiveColors.neutral[50],
              secondaryTextColor: currentActiveColors.neutral[300],
              themeBackgroundColor: currentActiveColors.neutral[900],
              iconBorderColor: currentActiveColors.neutral[700],
              accentColor: currentActiveColors.primary[600],
              inputBackgroundColor: currentActiveColors.neutral[700],
              inputBorderColor: currentActiveColors.neutral[600],
              inputPlaceholderColor: currentActiveColors.neutral[400],
              cardBorderColor: currentActiveColors.neutral[700],
              cardUnclickableBackgroundColor: 'none',
              cardUnclickableBorderColor: currentActiveColors.neutral[700],
              cardDividerColor: currentActiveColors.neutral[700],
            },
          },
        },
        promptSettingConfig: {
          promptPaymentPasswordSettingWhenSign: PromptSettingType.first,
          promptMasterPasswordSettingWhenLogin: PromptSettingType.first,
        },
        wallet: {
          visible: true,
          themeType: 'dark',
          customStyle: {
            supportChains: SUPPORTED_CHAIN_IDS,
            dark: {
              colorAccent: currentActiveColors.primary[600],
              colorPrimary: currentActiveColors.neutral[900],
              colorOnPrimary: currentActiveColors.neutral[200],
              primaryButtonBackgroundColors: [currentActiveColors.primary[600], currentActiveColors.primary[600]],
              primaryIconButtonBackgroundColors: [currentActiveColors.primary[600], currentActiveColors.primary[600]],
              primaryButtonTextColor: currentActiveColors.neutral[50],
              cancelButtonBackgroundColor: currentActiveColors.neutral[600],
              backgroundColors: [
                currentActiveColors.neutral[950],
                [
                  [`${currentActiveColors.primary[200]}66`, `${currentActiveColors.primary[200]}00`],
                  [`${currentActiveColors.tertiary[400]}4d`, `${currentActiveColors.tertiary[400]}00`],
                ],
              ],
              messageColors: [currentActiveColors.error[600], currentActiveColors.error[600]],
              borderGlowColors: [`${currentActiveColors.tertiary[400]}40`, currentActiveColors.neutral[800]],
              modalMaskBackgroundColor: `${currentActiveColors.neutral[950]}b3`,
              primaryTextColor: currentActiveColors.neutral[400],
            },
          },
        },
      }}
    >
      <ParticleProvider>
        <Provider store={store}>
          <IntlProvider>
            <SWRConfig
              value={{
                refreshInterval: 30000,
                refreshWhenHidden: false,
                refreshWhenOffline: false,
                use: [swrGCMiddleware],
              }}
            >
              <ToastContainer
                className='notify-class'
                position='bottom-left'
                theme='dark'
                closeOnClick={false}
                transition={Zoom}
                autoClose={5000}
                hideProgressBar
                closeButton={false}
              />
              <ContextProviders>{children}</ContextProviders>
            </SWRConfig>
          </IntlProvider>
        </Provider>
      </ParticleProvider>
    </AuthCoreContextProvider>
  )
}
