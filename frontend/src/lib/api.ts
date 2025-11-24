import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export type CreateGroupDto = {
  name: string
  participants: string[]
}

export type CreateMultipleGroupsDto = {
  groups: CreateGroupDto[]
}

export type GroupResult = {
  success: boolean
  group_id?: string
  message: string
  error?: string
}

export type CreateMultipleGroupsResponse = {
  total: number
  successful: number
  failed: number
  results: Array<{
    group: string
    success: boolean
    group_id?: string
    message: string
    error?: string
  }>
}

export type Message = {
  id: string
  body: string
  from: string
  timestamp: number
  type: string
  isMedia: boolean
  isGroupMsg: boolean
  media?: {
    mimetype?: string
    filename?: string
    mediaUrl?: string
    caption?: string
  }
  contact?: {
    name?: string
    number?: string
  }
}

export type GetMessagesResponse = {
  success: boolean
  group_id: string
  message_count: number
  messages: Message[]
  retrieved_at?: string
  error?: string
  debug_info?: {
    group_id_used?: string
    error_type?: string
    traceback?: string
  }
}

export type AnalyzeMessagesResponse = {
  success: boolean
  analysis?: any
  error?: string
}

export type ConnectionStatus = {
  sessionExists: boolean
  isFirstTime?: boolean
  message: string
  error?: string
}

export const groupsApi = {
  checkStatus: async (): Promise<ConnectionStatus> => {
    const response = await api.get<ConnectionStatus>('/groups/status')
    return response.data
  },

  createGroup: async (data: CreateGroupDto): Promise<GroupResult> => {
    const response = await api.post<GroupResult>('/groups/create', data, {
      timeout: 300000, // 5 minutes timeout for QR code scanning
    })
    return response.data
  },

  createMultipleGroups: async (
    data: CreateMultipleGroupsDto,
  ): Promise<CreateMultipleGroupsResponse> => {
    const response = await api.post<CreateMultipleGroupsResponse>(
      '/groups/create-multiple',
      data,
      {
        timeout: 600000, // 10 minutes timeout for multiple groups
      },
    )
    return response.data
  },
}

export const messagesApi = {
  getGroupMessages: async (
    groupId: string,
    limit?: number,
    includeMedia: boolean = true,
  ): Promise<GetMessagesResponse> => {
    const params = new URLSearchParams()
    if (limit) params.append('limit', limit.toString())
    params.append('includeMedia', includeMedia.toString())
    
    const response = await api.get<GetMessagesResponse>(
      `/messages/group/${groupId}?${params.toString()}`,
      {
        timeout: 300000, // 5 minutes timeout
      },
    )
    return response.data
  },

  analyzeMessages: async (
    groupId: string,
    analysisType: string = 'summary',
  ): Promise<AnalyzeMessagesResponse> => {
    const response = await api.post<AnalyzeMessagesResponse>(
      '/messages/analyze',
      { groupId, analysisType },
      {
        timeout: 300000, // 5 minutes timeout
      },
    )
    return response.data
  },
}

