import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

export const ME_KEY = ['me']

// Sesi yang berakhir di tengah pemakaian mengembalikan pengguna ke halaman masuk.
function handleError(error) {
  if (error.status === 401) queryClient.setQueryData(ME_KEY, null)
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      staleTime: 10_000,
      // Galat 4xx tidak akan berubah jika diulang.
      retry: (count, error) => count < 2 && !(error.status >= 400 && error.status < 500),
    },
  },
})
