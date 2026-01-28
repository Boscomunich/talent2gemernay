import { useAppSelector } from '@renderer/libs/store'

export function ConnectionManager() {
  const { status, lastHeartbeatAt } = useAppSelector((state) => state.connection)

  const simulateDrop = () => window.api.invoke('ws:simulate-drop')
  const reconnect = () => window.api.invoke('ws:reconnect')

  const getStatusStyles = () => {
    switch (status) {
      case 'connected':
        return { color: 'bg-green-500', label: 'Connected', pulse: '' }
      case 'reconnecting':
        return { color: 'bg-yellow-500', label: 'Reconnecting', pulse: 'animate-pulse' }
      default:
        return { color: 'bg-red-500', label: 'Offline', pulse: '' }
    }
  }

  const { color, label, pulse } = getStatusStyles()

  return (
    <div className="flex items-center gap-4 p-2 bg-muted text-xs border-b">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${color} ${pulse}`} />
        <span className="capitalize font-medium">{label}</span>
      </div>

      <div className="flex gap-3 ml-auto">
        <button
          onClick={simulateDrop}
          className="text-red-500 hover:text-red-600 transition-colors"
        >
          Simulate Drop
        </button>

        {status !== 'connected' && (
          <button onClick={reconnect} className="text-blue-500 hover:text-blue-600 font-bold">
            Manual Reconnect
          </button>
        )}
      </div>

      {lastHeartbeatAt && (
        <span className="text-[10px] opacity-50 font-mono">
          Last Ping: {new Date(lastHeartbeatAt).toLocaleTimeString()}
        </span>
      )}
    </div>
  )
}
