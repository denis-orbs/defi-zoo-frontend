import { useCallback, useState } from 'react'

interface UseWalletModalReturn {
  isOpen: boolean
  openModal: (callback?: () => void) => void
  closeModal: () => void
}

export const useWalletModal = (): UseWalletModalReturn => {
  const [isOpen, setIsOpen] = useState(false)
  const [onConnectCallback, setOnConnectCallback] = useState<(() => void) | undefined>()

  const openModal = useCallback((callback?: () => void) => {
    setIsOpen(true)
    if (callback) {
      setOnConnectCallback(() => callback)
    }
  }, [])

  const closeModal = useCallback(() => {
    setIsOpen(false)
    if (onConnectCallback) {
      onConnectCallback()
      setOnConnectCallback(undefined)
    }
  }, [onConnectCallback])

  return {
    isOpen,
    openModal,
    closeModal,
  }
}
