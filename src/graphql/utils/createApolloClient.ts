import {
  type DefaultOptions,
  type NormalizedCacheObject,
  type TypePolicies,
  ApolloClient,
  HttpLink,
  InMemoryCache,
} from '@apollo/client'

export const createApolloClient = (
  uri: string,
  apiKey?: string,
  options?: {
    typePolicies?: TypePolicies
    defaultOptions?: DefaultOptions
  },
): ApolloClient<NormalizedCacheObject> =>
  new ApolloClient({
    link: new HttpLink({ uri, headers: apiKey ? { Authorization: `Bearer ${apiKey}` } : undefined }),
    cache: new InMemoryCache({ typePolicies: options?.typePolicies }),
    defaultOptions: options?.defaultOptions,
  })
