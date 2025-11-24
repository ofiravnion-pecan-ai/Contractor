import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Send, AlertCircle, CheckCircle2, MessageSquare } from 'lucide-react'
import { useCreateMultipleGroups } from '@/hooks/useGroups'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { GroupMessages } from '@/components/GroupMessages'

interface Group {
  name: string
  participants: string[]
}

function App() {
  const [groupName, setGroupName] = useState('')
  const [participants, setParticipants] = useState<string[]>([''])
  const [groups, setGroups] = useState<Group[]>([])
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [selectedGroupName, setSelectedGroupName] = useState<string>('')

  const connectionStatus = useConnectionStatus()
  const createMultipleGroupsMutation = useCreateMultipleGroups()
  
  const isFirstTime = connectionStatus.data?.isFirstTime ?? !connectionStatus.data?.sessionExists
  const isCheckingConnection = connectionStatus.isLoading

  const addParticipant = () => {
    setParticipants([...participants, ''])
  }

  const removeParticipant = (index: number) => {
    setParticipants(participants.filter((_, i) => i !== index))
  }

  const updateParticipant = (index: number, value: string) => {
    const updated = [...participants]
    updated[index] = value
    setParticipants(updated)
  }

  const addGroup = () => {
    if (groupName.trim() && participants.some(p => p.trim())) {
      setGroups([...groups, {
        name: groupName,
        participants: participants.filter(p => p.trim())
      }])
      setGroupName('')
      setParticipants([''])
    }
  }

  const removeGroup = (index: number) => {
    setGroups(groups.filter((_, i) => i !== index))
  }

  const createGroups = () => {
    if (groups.length === 0) {
      return
    }
    
    createMultipleGroupsMutation.mutate(
      {
        groups: groups.map((g) => ({
          name: g.name,
          participants: g.participants,
        })),
      },
      {
        onSuccess: () => {
          setGroups([])
          // Refresh connection status after successful creation
          connectionStatus.refetch()
        },
      },
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            WhatsApp Group Creator
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Create multiple WhatsApp groups easily
          </p>
        </div>

        {/* Connection Status Banner */}
        {!isCheckingConnection && (
          <Card className={isFirstTime ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' : 'border-green-500 bg-green-50 dark:bg-green-900/20'}>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                {isFirstTime ? (
                  <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                )}
                <div className="flex-1">
                  {isFirstTime ? (
                    <div>
                      <p className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                        First Time Setup Required
                      </p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
                        You need to connect WhatsApp Web before creating groups. When you click "Create Groups", 
                        a browser window will open with a QR code. Scan it with WhatsApp on your phone.
                      </p>
                      <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                        <p><strong>Steps:</strong></p>
                        <ol className="list-decimal list-inside space-y-1 ml-2">
                          <li>Click "Create Groups" button below</li>
                          <li>A browser window will open automatically</li>
                          <li>Wait for QR code to appear (10-20 seconds)</li>
                          <li>Open WhatsApp on your phone</li>
                          <li>Go to: Settings → Linked Devices → Link a Device</li>
                          <li>Scan the QR code shown in the browser</li>
                          <li>Wait for connection (may take 1-2 minutes)</li>
                        </ol>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold text-green-800 dark:text-green-200">
                        ✅ WhatsApp Connected
                      </p>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        You're ready to create groups! No QR code scanning needed.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Add Group</CardTitle>
            <CardDescription>
              Enter group name and participant phone numbers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="group-name">Group Name</Label>
              <Input
                id="group-name"
                placeholder="e.g., Haifa Site"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="mt-2"
              />
            </div>

            <div>
              <Label>Participants</Label>
              <div className="space-y-2">
                {participants.map((participant, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="Phone number (e.g., 972502997120)"
                      value={participant}
                      onChange={(e) => updateParticipant(index, e.target.value)}
                    />
                    {participants.length > 1 && (
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeParticipant(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={addParticipant}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Participant
                </Button>
              </div>
            </div>

            <Button onClick={addGroup} className="w-full">
              Add to Queue
            </Button>
          </CardContent>
        </Card>

        {groups.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Groups Queue ({groups.length})</CardTitle>
              <CardDescription>
                Review groups before creating
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {groups.map((group, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between p-4 border rounded-lg"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold">{group.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {group.participants.length} participant(s)
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeGroup(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {groups.length > 0 && (
          <Card>
            <CardContent className="pt-6 space-y-4">
              {createMultipleGroupsMutation.isPending && (
                <div className={`p-4 border rounded-md ${
                  isFirstTime 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' 
                    : 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800'
                }`}>
                  <p className={`text-sm font-semibold ${
                    isFirstTime 
                      ? 'text-blue-800 dark:text-blue-200' 
                      : 'text-gray-800 dark:text-gray-200'
                  }`}>
                    ⏳ Creating groups...
                  </p>
                  {isFirstTime && (
                    <div className="mt-3 space-y-2 text-sm text-blue-700 dark:text-blue-300">
                      <p><strong>📱 QR Code Scanning Required:</strong></p>
                      <ol className="list-decimal list-inside space-y-1 ml-2">
                        <li>Check for a browser window that opened automatically</li>
                        <li>Wait 10-20 seconds for QR code to appear</li>
                        <li>Open WhatsApp → Settings → Linked Devices → Link a Device</li>
                        <li>Scan the QR code shown in the browser</li>
                        <li>Wait for "✅ Connected" message (1-2 minutes)</li>
                      </ol>
                      <p className="mt-2 text-xs italic">
                        ⚠️ Do not close the browser window or this page until groups are created.
                      </p>
                    </div>
                  )}
                  {!isFirstTime && (
                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-2">
                      Creating your groups... This should only take a few seconds.
                    </p>
                  )}
                </div>
              )}
              <Button
                onClick={createGroups}
                disabled={createMultipleGroupsMutation.isPending}
                className="w-full"
                size="lg"
              >
                {createMultipleGroupsMutation.isPending ? (
                  'Creating Groups...'
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Create {groups.length} Group(s)
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {createMultipleGroupsMutation.isSuccess && (
          <Card className="border-green-500">
            <CardContent className="pt-6">
              <p className="text-green-600 font-semibold">
                Successfully created {createMultipleGroupsMutation.data.successful} of{' '}
                {createMultipleGroupsMutation.data.total} group(s)
              </p>
              {createMultipleGroupsMutation.data.failed > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-yellow-600 font-semibold">
                    {createMultipleGroupsMutation.data.failed} group(s) failed to create
                  </p>
                  <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    {createMultipleGroupsMutation.data.results
                      .filter(r => !r.success)
                      .map((result, idx) => (
                        <div key={idx} className="p-2 bg-red-50 dark:bg-red-900/20 rounded">
                          <p className="font-semibold text-red-800 dark:text-red-200">
                            {result.group}
                          </p>
                          <p className="text-red-700 dark:text-red-300 text-xs mt-1">
                            {result.error || result.message}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {/* Show successful groups with view messages button */}
              {createMultipleGroupsMutation.data.results
                .filter(r => r.success)
                .length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold text-green-800 dark:text-green-200 mb-2">
                    Created Groups:
                  </p>
                  {createMultipleGroupsMutation.data.results
                    .filter(r => r.success)
                    .map((result, idx) => {
                      // Debug: log the result structure
                      console.log('Group result:', result)
                      
                      // Try to get group_id from different possible locations
                      // Handle both string and object formats
                      let groupId: string | null = null
                      const rawGroupId = result.group_id || (result as any).id || (result as any).groupId || null
                      
                      if (rawGroupId) {
                        // If it's an object with _serialized, use that
                        if (typeof rawGroupId === 'object' && rawGroupId !== null) {
                          groupId = rawGroupId._serialized || rawGroupId.id || JSON.stringify(rawGroupId)
                        } else {
                          // If it's already a string, use it directly
                          groupId = String(rawGroupId)
                        }
                      }
                      
                      return (
                        <div key={idx} className="mt-2 p-3 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <p className="font-semibold text-green-800 dark:text-green-200">
                                {result.group}
                              </p>
                              {groupId ? (
                                <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                                  Group ID: {groupId}
                                </p>
                              ) : (
                                <div className="mt-1">
                                  <p className="text-xs text-yellow-700 dark:text-yellow-300">
                                    Group created successfully
                                  </p>
                                  <p className="text-xs text-gray-500 mt-1">
                                    Debug: {JSON.stringify(result).substring(0, 100)}...
                                  </p>
                                </div>
                              )}
                            </div>
                            {groupId ? (
                              <Button
                                onClick={() => {
                                  setSelectedGroupId(groupId!)
                                  setSelectedGroupName(result.group)
                                }}
                                size="sm"
                                variant="outline"
                                className="ml-4"
                              >
                                <MessageSquare className="h-4 w-4 mr-2" />
                                View Messages
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="ml-4"
                                disabled
                                title="Group ID not available - check console for details"
                              >
                                <MessageSquare className="h-4 w-4 mr-2" />
                                View Messages
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {createMultipleGroupsMutation.isError && (
          <Card className="border-red-500">
            <CardContent className="pt-6">
              <p className="text-red-600 font-semibold mb-2">Failed to create groups</p>
              <div className="text-red-600 text-sm space-y-2">
                {createMultipleGroupsMutation.error instanceof Error ? (
                  <div>
                    <p className="whitespace-pre-line">{createMultipleGroupsMutation.error.message}</p>
                  </div>
                ) : (
                  <p>Failed to create groups</p>
                )}
              </div>
              {createMultipleGroupsMutation.error instanceof Error && 
               createMultipleGroupsMutation.error.message.includes('Participant') && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                  <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold mb-1">
                    💡 Important: WhatsApp Requirement
                  </p>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    All participants must be saved in your WhatsApp contacts before creating a group.
                    Make sure the phone numbers are correct and the contacts exist in your phone.
                  </p>
                </div>
              )}
              {isFirstTime && (
                <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200">
                    <strong>Note:</strong> If this is your first time, you need to scan a QR code. 
                    A browser window should open - scan the QR code with WhatsApp on your phone.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Group Messages View */}
        {selectedGroupId && (
          <div className="mt-6">
            <Button
              onClick={() => {
                setSelectedGroupId(null)
                setSelectedGroupName('')
              }}
              variant="ghost"
              className="mb-4"
            >
              ← Back to Group Creation
            </Button>
            <GroupMessages groupId={selectedGroupId} groupName={selectedGroupName} />
          </div>
        )}
      </div>
    </div>
  )
}

export default App
