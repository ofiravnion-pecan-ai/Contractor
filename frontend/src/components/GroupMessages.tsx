import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useQuery } from '@tanstack/react-query'
import { groupsApi, messagesApi } from '@/lib/api'
import { MessageCircle, Image, Video, File, Download, RefreshCw } from 'lucide-react'
import type { Message } from '@/lib/api'

interface GroupMessagesProps {
  groupId: string
  groupName: string
}

export function GroupMessages({ groupId, groupName }: GroupMessagesProps) {
  const [limit, setLimit] = useState<number>(50)
  const [includeMedia, setIncludeMedia] = useState(true)

  const {
    data: messagesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['group-messages', groupId, limit, includeMedia],
    queryFn: () => messagesApi.getGroupMessages(groupId, limit, includeMedia),
    enabled: !!groupId,
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const formatTimestamp = (timestamp: number) => {
    if (!timestamp) return 'Unknown time'
    const date = new Date(timestamp * 1000)
    return date.toLocaleString()
  }

  const getMediaIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <Image className="h-4 w-4" />
      case 'video':
        return <Video className="h-4 w-4" />
      case 'audio':
        return <File className="h-4 w-4" />
      case 'document':
        return <File className="h-4 w-4" />
      default:
        return <File className="h-4 w-4" />
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-gray-500">Loading messages...</p>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="border-red-500">
        <CardContent className="pt-6">
          <p className="text-red-600 font-semibold mb-2">
            Error loading messages
          </p>
          <p className="text-red-600 text-sm mb-2">
            {error instanceof Error ? error.message : 'Unknown error'}
          </p>
          {messagesData?.debug_info && (
            <div className="mt-4 p-3 bg-gray-100 dark:bg-gray-800 rounded text-xs">
              <p className="font-semibold mb-1">Debug Info:</p>
              <p>Group ID used: {messagesData.debug_info.group_id_used}</p>
              <p>Error type: {messagesData.debug_info.error_type}</p>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  const messages = messagesData?.messages || []
  const hasMessages = messages.length > 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              {groupName} - Messages
            </CardTitle>
            <CardDescription>
              {messagesData?.message_count || 0} message(s) • Group ID: {groupId}
              {messagesData?.success === false && messagesData?.error && (
                <span className="text-red-500 ml-2">• Error: {messagesData.error}</span>
              )}
            </CardDescription>
          </div>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm">Limit:</label>
            <Input
              type="number"
              value={limit}
              onChange={(e) => setLimit(parseInt(e.target.value) || 50)}
              className="w-20"
              min={1}
              max={1000}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="includeMedia"
              checked={includeMedia}
              onChange={(e) => setIncludeMedia(e.target.checked)}
            />
            <label htmlFor="includeMedia" className="text-sm">
              Include Media
            </label>
          </div>
        </div>

        {/* Messages List */}
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-2">No messages found</p>
              {messagesData?.success === false ? (
                <div className="text-sm text-red-600 dark:text-red-400">
                  <p>Error: {messagesData.error}</p>
                  {messagesData.debug_info && (
                    <p className="mt-2 text-xs">Group ID used: {messagesData.debug_info.group_id_used}</p>
                  )}
                </div>
              ) : messagesData?.success === true ? (
                <p className="text-sm text-gray-400">
                  The group exists but has no messages yet. Try sending a message to the group.
                </p>
              ) : (
                <p className="text-sm text-gray-400">
                  Make sure messages were sent to this group and try refreshing.
                </p>
              )}
            </div>
          ) : (
            messages.map((message: Message) => (
              <div
                key={message.id}
                className="p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">
                        {message.contact?.name || message.from}
                      </span>
                      {message.isMedia && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          {getMediaIcon(message.type)}
                          {message.type}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {formatTimestamp(message.timestamp)}
                    </p>
                  </div>
                </div>
                
                {/* Message Body - Hide if media exists or if it's base64 data */}
                {message.body && !message.isMedia && (() => {
                  // Check if body is just base64 data (media messages often have base64 in body)
                  const bodyStr = String(message.body).trim()
                  // Base64 can contain A-Z, a-z, 0-9, +, /, = and whitespace
                  const isBase64 = /^[A-Za-z0-9+\/\s=]+$/.test(bodyStr) && bodyStr.length > 50
                  
                  // Don't show body if it's base64
                  if (isBase64) {
                    return null
                  }
                  
                  return <p className="text-sm mt-2 whitespace-pre-wrap">{message.body}</p>
                })()}
                
                {/* Media */}
                {message.isMedia && message.media && (
                  <div className="mt-3 p-2 bg-gray-100 dark:bg-gray-700 rounded">
                    {/* Show media preview if available */}
                    {message.media.data && (() => {
                      // Clean the base64 data - remove any whitespace, newlines, and ensure it's valid
                      let cleanBase64 = String(message.media.data).trim().replace(/\s/g, '')
                      
                      // Remove data URL prefix if present
                      if (cleanBase64.startsWith('data:')) {
                        const base64Index = cleanBase64.indexOf('base64,')
                        if (base64Index !== -1) {
                          cleanBase64 = cleanBase64.substring(base64Index + 7)
                        }
                      }
                      
                      const mimeType = message.media.mimetype || 
                        (message.type === 'image' ? 'image/jpeg' : 
                         message.type === 'video' ? 'video/mp4' : 
                         message.type === 'audio' ? 'audio/mpeg' : 
                         'application/octet-stream')
                      const dataUrl = `data:${mimeType};base64,${cleanBase64}`
                      
                      return (
                        <div className="mb-3">
                          {message.type === 'image' && (
                            <div className="rounded overflow-hidden border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-2 flex justify-center items-center">
                              <img
                                src={dataUrl}
                                alt={message.media.caption || 'Image'}
                                className="max-w-full max-h-[600px] w-auto h-auto rounded object-contain"
                                style={{ display: 'block' }}
                                onError={(e) => {
                                  console.error('Image load error:', {
                                    error: e,
                                    dataUrlLength: dataUrl.length,
                                    base64Length: cleanBase64.length,
                                    mimeType: mimeType,
                                    firstChars: cleanBase64.substring(0, 50)
                                  })
                                  e.currentTarget.style.display = 'none'
                                  const parent = e.currentTarget.parentElement
                                  if (parent && !parent.querySelector('.error-message')) {
                                    const errorDiv = document.createElement('div')
                                    errorDiv.className = 'error-message text-red-500 text-xs p-2 text-center'
                                    errorDiv.textContent = `Failed to load image. Check console for details.`
                                    parent.appendChild(errorDiv)
                                  }
                                }}
                                onLoad={() => {
                                  console.log('✅ Image loaded successfully:', {
                                    mimeType: mimeType,
                                    base64Length: cleanBase64.length
                                  })
                                }}
                              />
                            </div>
                          )}
                          {message.type === 'video' && (
                            <video
                              controls
                              className="max-w-full max-h-96 rounded"
                              src={dataUrl}
                            >
                              Your browser does not support the video tag.
                            </video>
                          )}
                          {message.type === 'audio' && (
                            <audio
                              controls
                              className="w-full"
                              src={dataUrl}
                            >
                              Your browser does not support the audio tag.
                            </audio>
                          )}
                          {message.type === 'document' && (
                            <div className="p-4 bg-white dark:bg-gray-800 rounded border">
                              <File className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                              <p className="text-sm text-center text-gray-600 dark:text-gray-400">
                                Document: {message.media.filename || 'File'}
                              </p>
                            </div>
                          )}
                        </div>
                      )
                    })()}
                    <div className="flex items-center gap-2">
                      {getMediaIcon(message.type)}
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {message.media.filename || `${message.type} file`}
                        </p>
                        {message.media.caption && (
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            {message.media.caption}
                          </p>
                        )}
                        {message.media.mimetype && (
                          <p className="text-xs text-gray-500">{message.media.mimetype}</p>
                        )}
                      </div>
                      {message.media.data && (
                        <a
                          href={`data:${message.media.mimetype || 'application/octet-stream'};base64,${String(message.media.data).replace(/\s/g, '')}`}
                          download={message.media.filename || `media.${message.type}`}
                        >
                          <Button size="sm" variant="outline">
                            <Download className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}

