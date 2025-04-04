'use client'

import { NextIntlClientProvider } from 'next-intl'
import { ReactNode, useMemo } from 'react'
import { Provider } from 'react-redux'
import { ToastContainer, Zoom } from 'react-toastify'
import { persistStore } from 'redux-persist'
import { PersistGate } from 'redux-persist/integration/react'
import { SWRConfig } from 'swr'
import { State } from 'wagmi'

import { LOCALES } from '@/constant'
import { AssetsContextProvider } from '@/context/assetsContext'
import { FusionsContextProvider } from '@/context/fusionsContext'
import { ManualsContextProvider } from '@/context/manualsContext'
import { ProjectProvider } from '@/context/ProjectProvider'
import { TitleNotiContextProvider } from '@/context/titleNotiContext'
import { TokensContextProvider } from '@/context/tokensContext'
import { VaultsContextProvider } from '@/context/vaultsContext'
import enMessage from '@/lang/en.json'
import zhMessage from '@/lang/zh.json'
import { swrGCMiddleware } from '@/lib/swrMiddlewares'
import { WagmiClientProvider } from '@/providers/WagmiProvider'
import store from '@/stateV1'
import { useLocaleSettings } from '@/stateV1/settings/hooks'

function ContextProviders({ children }) {
  return (
    <ProjectProvider>
      <AssetsContextProvider>
        <VaultsContextProvider>
          <FusionsContextProvider>
            <ManualsContextProvider>
              <TokensContextProvider>
                <TitleNotiContextProvider>{children}</TitleNotiContextProvider>
              </TokensContextProvider>
            </ManualsContextProvider>
          </FusionsContextProvider>
        </VaultsContextProvider>
      </AssetsContextProvider>
    </ProjectProvider>
  )
}

function IntlProvider({ children }) {
  const { locale } = useLocaleSettings()

  const messages = useMemo(() => (locale === LOCALES.en ? enMessage : zhMessage), [locale])
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      timeZone='America/Los_Angeles'
      onError={err => {
        if (err.code === 'MISSING_MESSAGE') {
          return
        }
        throw err
      }}
    >
      {children}
    </NextIntlClientProvider>
  )
}

const persistor = persistStore(store)

type Props = {
  children: ReactNode
  initialState: State | undefined
}

export function Providers({ children, initialState }: Props) {
  return (
    <WagmiClientProvider initialState={initialState}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <IntlProvider>
            {/* TODO: remove this SWR After getting rid of swr */}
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
        </PersistGate>
      </Provider>
    </WagmiClientProvider>
  )
}
