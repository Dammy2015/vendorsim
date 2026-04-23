import { useApp } from '../context/AppContext'
import { formatDateTime } from '../lib/utils'
import { cn } from '../lib/utils'
import { Bell, X, Mail, Hash, CheckCheck } from 'lucide-react'
import { Button } from './ui'

export default function NotificationPanel() {
  const { notifications, unreadCount, notificationPanelOpen, setNotificationPanelOpen, markNotificationRead, markAllRead } = useApp()

  return (
    <>
      <button
        onClick={() => setNotificationPanelOpen(true)}
        className="relative p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
        title="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {notificationPanelOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setNotificationPanelOpen(false)}>
          <div
            className="absolute right-0 top-0 h-full w-full sm:w-96 bg-white shadow-2xl border-l border-gray-200 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-gray-600" />
                <h2 className="font-semibold text-gray-900">Notifications</h2>
                {unreadCount > 0 && (
                  <span className="bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded"
                  >
                    <CheckCheck size={12} /> Mark all read
                  </button>
                )}
                <button onClick={() => setNotificationPanelOpen(false)} className="p-1 rounded hover:bg-gray-100">
                  <X size={16} className="text-gray-500" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-6">
                  <Bell size={40} className="text-gray-200 mb-3" />
                  <p className="text-sm font-medium text-gray-500">No notifications yet</p>
                  <p className="text-xs text-gray-400 mt-1">Notifications appear as you progress through the workflow</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {notifications.map((notif) => (
                    <li
                      key={notif.id}
                      className={cn(
                        'px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors',
                        !notif.read && 'bg-indigo-50/40'
                      )}
                      onClick={() => markNotificationRead(notif.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          'flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5',
                          notif.type === 'slack' ? 'bg-purple-100' : 'bg-blue-100'
                        )}>
                          {notif.type === 'slack'
                            ? <Hash size={13} className="text-purple-600" />
                            : <Mail size={13} className="text-blue-600" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                              {notif.type === 'slack' ? `Slack · ${notif.channel}` : `Email · ${notif.recipient}`}
                            </span>
                            {!notif.read && <div className="w-2 h-2 bg-indigo-600 rounded-full flex-shrink-0" />}
                          </div>
                          {notif.subject && (
                            <p className="text-sm font-medium text-gray-900 truncate">{notif.subject}</p>
                          )}
                          <p className="text-sm text-gray-600 line-clamp-2">{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">{formatDateTime(notif.timestamp)}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50">
              <p className="text-xs text-gray-500 text-center">
                Simulated notifications — not real Slack or email messages
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
