import { QueryClient } from '@tanstack/react-query'

// Create a mutable reference that will hold the active QueryClient
let globalQueryClient: QueryClient | null = null

// Function to set the QueryClient reference
export function setQueryClient(client: QueryClient) {
  globalQueryClient = client
}

// Function to get the QueryClient reference with SSR safety
export function getQueryClient(): QueryClient {
  if (!globalQueryClient) {
    // For SSR, return a temporary client that won't be persisted
    if (typeof window === 'undefined') {
      return new QueryClient()
    }
    throw new Error('QueryClient not initialized. Ensure setQueryClient is called before using getQueryClient')
  }
  return globalQueryClient
}
