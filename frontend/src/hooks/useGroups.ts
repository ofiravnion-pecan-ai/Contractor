import { useMutation, useQueryClient } from '@tanstack/react-query'
import { groupsApi } from '@/lib/api'
import type { CreateGroupDto, CreateMultipleGroupsDto } from '@/lib/api'

export const useCreateGroup = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateGroupDto) => groupsApi.createGroup(data),
    onSuccess: () => {
      // Invalidate queries if needed
      queryClient.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}

export const useCreateMultipleGroups = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateMultipleGroupsDto) =>
      groupsApi.createMultipleGroups(data),
    onSuccess: () => {
      // Invalidate queries if needed
      queryClient.invalidateQueries({ queryKey: ['groups'] })
      // Refresh connection status after successful group creation
      queryClient.invalidateQueries({ queryKey: ['connection-status'] })
    },
  })
}

