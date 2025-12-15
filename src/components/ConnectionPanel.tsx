import { useState } from 'react'
import { motion } from 'framer-motion'
import { Power, Globe, Settings as SettingsIcon } from 'lucide-react'
import { invoke } from '@tauri-apps/api/core'
import clsx from 'clsx'
import { SettingsModal } from './SettingsModal'

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export function ConnectionPanel() {
    const [status, setStatus] = useState<ConnectionStatus>('disconnected')
    const [server, _setServer] = useState('Germany - Frankfurt')
    const [errorMsg, setErrorMsg] = useState('')
    const [showSettings, setShowSettings] = useState(false)

    const toggleConnection = async () => {
        setErrorMsg('')
        try {
            if (status === 'connected') {
                setStatus('disconnected')
                await invoke('disconnect_vpn')
            } else {
                // Read config
                const saved = localStorage.getItem('hider_config')
                if (!saved) {
                    throw "No configuration found. Please check Settings."
                }
                const config = JSON.parse(saved)
                if (!config.wgPrivateKey || !config.wgEndpoint) {
                    throw "Missing WireGuard keys. Please configure Settings."
                }

                setStatus('connecting')
                // Pass arguments to backend
                await invoke('connect_vpn', {
                    privateKey: config.wgPrivateKey,
                    peerPublicKey: config.wgPublicKey,
                    endpoint: config.wgEndpoint,
                    internalIp: config.wgIp
                })
                setStatus('connected')
            }
        } catch (err: any) {
            console.error(err)
            setStatus('error')
            setErrorMsg(typeof err === 'string' ? err : 'Connection failed')
            // Reset after delay
            setTimeout(() => setStatus('disconnected'), 3000)
        }
    }

    return (
        <div className="flex flex-col h-full p-6 gap-6 relative">
            <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />

            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white tracking-tight">Connection</h2>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowSettings(true)}
                        className="text-zinc-500 hover:text-white transition-colors"
                    >
                        <SettingsIcon size={18} />
                    </button>
                    <div className={clsx(
                        "px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2",
                        status === 'connected' ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-400"
                    )}>
                        <div className={clsx("w-2 h-2 rounded-full", status === 'connected' ? "bg-emerald-500" : "bg-zinc-500")} />
                        {status === 'connected' ? 'SECURE' : 'UNPROTECTED'}
                    </div>
                </div>
            </div>

            {/* Main Action Button */}
            <div className="flex-1 flex items-center justify-center py-8">
                <motion.button
                    onClick={toggleConnection}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={clsx(
                        "relative w-48 h-48 rounded-full flex flex-col items-center justify-center border-4 transition-all duration-500",
                        status === 'connected'
                            ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_40px_rgba(16,185,129,0.3)]"
                            : "border-zinc-700 bg-zinc-800/50 hover:border-blue-500 hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]"
                    )}
                >
                    <motion.div
                        animate={{ rotate: status === 'connecting' ? 360 : 0 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                        <Power size={64} className={clsx(
                            "transition-colors duration-500",
                            status === 'connected' ? "text-emerald-400" : "text-zinc-400"
                        )} />
                    </motion.div>
                    <span className="mt-4 text-sm font-medium text-zinc-400 uppercase tracking-widest">
                        {status === 'connecting' ? 'Connecting...' : status === 'connected' ? 'Disconnect' : 'Connect'}
                    </span>
                </motion.button>
            </div>

            {/* Error Message Toast */}
            {status === 'error' && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm text-center"
                >
                    {errorMsg}
                </motion.div>
            )}

            {/* Server Selector */}
            <div className="bg-zinc-900/50 rounded-xl p-4 border border-white/5 space-y-3">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Selected Server</label>
                <div className="flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                            <Globe size={16} />
                        </div>
                        <div>
                            <div className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">
                                {server}
                            </div>
                            <div className="text-xs text-zinc-500 flex items-center gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                24ms latency
                            </div>
                        </div>
                    </div>
                    <motion.div whileHover={{ x: 2 }} className="text-zinc-600">
                        ›
                    </motion.div>
                </div>
            </div>
        </div>
    )
}
