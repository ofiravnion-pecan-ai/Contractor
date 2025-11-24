import { useQuery } from '@tanstack/react-query'
import { groupsApi } from '@/lib/api'

export const useConnectionStatus = () => {
  return useQuery({
    queryKey: ['connection-status'],
    queryFn: () => groupsApi.checkStatus(),
    refetchInterval: 5000, // Check every 5 seconds
    retry: false,
  })
}

