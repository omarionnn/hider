import { useState } from 'react'
import { Shield, MessageSquare, LayoutDashboard } from 'lucide-react'
import clsx from 'clsx'
import { ConnectionPanel } from './components/ConnectionPanel'
import { ObfuscationPanel } from './components/ObfuscationPanel'
import { ChatInterface } from './components/ChatInterface'

type Tab = 'dashboard' | 'chat'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')

  return (
    <div className="app-shell flex flex-col h-screen text-white overflow-hidden font-sans">
      {/* Custom Title Bar */}
      <div className="titlebar shrink-0" data-tauri-drag-region>
        <div className="titlebar-branding">
          <Shield size={16} className="text-blue-500" />
          <span>Hider</span>
        </div>
      </div>

      <div className="main-content flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="sidebar w-[60px] lg:w-[200px] shrink-0 flex flex-col items-center lg:items-stretch py-4 gap-2 border-r border-white/5 bg-[#16191f]">
          <div
            onClick={() => setActiveTab('dashboard')}
            className={clsx(
              "flex items-center gap-3 px-3 py-2 mx-2 rounded-lg cursor-pointer transition-all",
              activeTab === 'dashboard' ? "bg-blue-500/10 text-blue-400" : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
            )}
          >
            <LayoutDashboard size={20} />
            <span className="hidden lg:block text-sm font-medium">Dashboard</span>
          </div>

          <div
            onClick={() => setActiveTab('chat')}
            className={clsx(
              "flex items-center gap-3 px-3 py-2 mx-2 rounded-lg cursor-pointer transition-all",
              activeTab === 'chat' ? "bg-purple-500/10 text-purple-400" : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
            )}
          >
            <MessageSquare size={20} />
            <span className="hidden lg:block text-sm font-medium">Assistant</span>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 flex overflow-hidden bg-[#0f1115]">
          {activeTab === 'dashboard' ? (
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-0 overflow-hidden">
              <div className="border-r border-white/5 overflow-y-auto">
                <ConnectionPanel />
              </div>
              <div className="overflow-y-auto">
                <ObfuscationPanel />
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-hidden">
              <ChatInterface />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
