import { getQueryClient } from '@/lib/query-client'

export async function prefetchQuery<T>({
  queryKey,
  queryFn,
  staleTime,
}: {
  queryKey: any[]
  queryFn: () => Promise<T>
  staleTime?: number
}): Promise<void> {
  const queryClient = getQueryClient()

  await queryClient.prefetchQuery({
    queryKey,
    queryFn,
    staleTime,
  })
}

export async function prefetchQueries(
  queries: Array<{
    queryKey: any[]
    queryFn: () => Promise<any>
    staleTime?: number
  }>,
): Promise<void> {
  const queryClient = getQueryClient()

  await Promise.all(
    queries.map(({ queryKey, queryFn, staleTime }) =>
      queryClient.prefetchQuery({
        queryKey,
        queryFn,
        staleTime,
      }),
    ),
  )
}
