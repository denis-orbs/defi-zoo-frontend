'use client'

import { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { Provider } from 'react-redux'
import { ToastContainer, Zoom } from 'react-toastify'
import { persistStore } from 'redux-persist'
import { PersistGate } from 'redux-persist/integration/react'
import { SWRConfig } from 'swr'
import { State } from 'wagmi'

import { FusionsContextProvider } from '@/context/fusionsContext'
import { IntegralPositionsProvider } from '@/context/IntegralPositionsContext'
import { OnboardingProvider } from '@/context/OnboardingProvider'
import { ProjectProvider } from '@/context/ProjectProvider'
import { TitleNotiContextProvider } from '@/context/titleNotiContext'
import { TokensContextProvider } from '@/context/tokensContext'
import { VaultsContextProvider } from '@/context/vaultsContext'
import i18n from '@/i18n'
import { swrGCMiddleware } from '@/lib/swrMiddlewares'
import { WagmiClientProvider } from '@/providers/WagmiProvider'
import store from '@/stateV1'

function ContextProviders({ children }) {
  return (
    <ProjectProvider>
      <OnboardingProvider>
        <IntegralPositionsProvider>
          <VaultsContextProvider>
            <FusionsContextProvider>
              <TokensContextProvider>
                <TitleNotiContextProvider>{children}</TitleNotiContextProvider>
              </TokensContextProvider>
            </FusionsContextProvider>
          </VaultsContextProvider>
        </IntegralPositionsProvider>
      </OnboardingProvider>
    </ProjectProvider>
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
          <I18nextProvider i18n={i18n}>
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
          </I18nextProvider>
        </PersistGate>
      </Provider>
    </WagmiClientProvider>
  )
}
