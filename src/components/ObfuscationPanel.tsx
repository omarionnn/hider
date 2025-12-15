import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Ghost, Shield } from 'lucide-react'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import clsx from 'clsx'

interface TrafficStats {
    real_bytes_sent: number
    fake_bytes_sent: number
    obfuscation_ratio: number
}

export function ObfuscationPanel() {
    const [active, setActive] = useState(false)
    const [stats, setStats] = useState<TrafficStats>({ real_bytes_sent: 0, fake_bytes_sent: 0, obfuscation_ratio: 0 })
    const [level, setLevel] = useState('Medium')

    useEffect(() => {
        // Listen for backend stats
        const unlisten = listen<TrafficStats>('obfuscation-stats', (event) => {
            setStats(event.payload)
        })

        return () => {
            unlisten.then(f => f())
        }
    }, [])

    const toggleObfuscation = async () => {
        try {
            if (active) {
                await invoke('disable_obfuscation')
            } else {
                await invoke('enable_obfuscation')
            }
            setActive(!active)
        } catch (err) {
            console.error("Failed to toggle obfuscation", err)
        }
    }

    const formatBytes = (bytes: number) => {
        if (bytes === 0) return '0 B'
        const k = 1024
        const sizes = ['B', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
    }

    return (
        <div className="flex flex-col h-full p-6 gap-6 overflow-y-auto">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                    <Ghost size={20} className="text-purple-400" />
                    Traffic Masking
                </h2>
                <motion.button
                    onClick={toggleObfuscation}
                    className={clsx(
                        "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
                        active ? 'bg-purple-500' : 'bg-zinc-700'
                    )}
                >
                    <span className={clsx(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ml-1",
                        active ? 'translate-x-5' : 'translate-x-0'
                    )} />
                </motion.button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/5">
                    <div className="text-zinc-500 text-xs uppercase mb-1">Real Traffic</div>
                    <div className="text-xl font-mono text-white">{formatBytes(stats.real_bytes_sent)}</div>
                </div>
                <div className="bg-zinc-900/50 p-4 rounded-xl border border-white/5 relative overflow-hidden">
                    <div className="absolute inset-0 bg-purple-500/5" />
                    <div className="text-purple-400 text-xs uppercase mb-1 relative z-10">Ghost Traffic</div>
                    <div className="text-xl font-mono text-purple-200 relative z-10">{formatBytes(stats.fake_bytes_sent)}</div>
                </div>
            </div>

            {/* Visualization Mock */}
            <div className="bg-zinc-900/30 rounded-xl p-4 border border-white/5 h-32 flex items-end justify-between gap-1 overflow-hidden">
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className={clsx(
                            "w-full rounded-t-sm",
                            i % 3 === 0 ? "bg-purple-500/40" : "bg-zinc-700/40"
                        )}
                        animate={{
                            height: active ? `${Math.random() * 80 + 10}%` : '10%'
                        }}
                        transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse", delay: i * 0.05 }}
                    />
                ))}
            </div>

            {/* Level Selector */}
            <div className="space-y-3">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Masking Intensity</label>
                <div className="grid grid-cols-4 gap-2">
                    {['Low', 'Medium', 'High', 'Max'].map((l) => (
                        <button
                            key={l}
                            onClick={() => setLevel(l)}
                            className={clsx(
                                "py-2 rounded-lg text-xs font-medium transition-all border",
                                level === l
                                    ? "bg-purple-500/20 border-purple-500 text-purple-400"
                                    : "bg-zinc-800/50 border-transparent text-zinc-400 hover:bg-zinc-800"
                            )}
                        >
                            {l}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 flex gap-3 items-start">
                <Shield size={16} className="text-blue-400 mt-0.5 shrink-0" />
                <div className="text-xs text-blue-200 leading-relaxed">
                    AI Monitoring active. Traffic patterns are being dynamically adjusted to match <span className="text-white font-medium">Video Streaming</span> behavior.
                </div>
            </div>
        </div>
    )
}
