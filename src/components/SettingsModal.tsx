import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save, Key, Server, Lock } from 'lucide-react'

interface SettingsModalProps {
    isOpen: boolean
    onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
    const [config, setConfig] = useState({
        anthropicKey: '',
        wgPrivateKey: '',
        wgPublicKey: '',
        wgEndpoint: '',
        wgIp: '10.100.0.2'
    })

    useEffect(() => {
        const saved = localStorage.getItem('hider_config')
        if (saved) setConfig(JSON.parse(saved))
    }, [])

    const handleSave = () => {
        localStorage.setItem('hider_config', JSON.stringify(config))
        onClose()
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                        className="relative bg-[#16191f] border border-white/10 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
                    >
                        <div className="flex items-center justify-between p-4 border-b border-white/5">
                            <h3 className="text-white font-semibold flex items-center gap-2">
                                <Server size={18} className="text-blue-500" />
                                Configuration
                            </h3>
                            <button onClick={onClose} className="text-zinc-500 hover:text-white"><X size={18} /></button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="space-y-1">
                                <label className="text-xs text-zinc-500 uppercase font-medium flex gap-1 items-center">
                                    <Key size={12} /> WireGuard Client Private Key
                                </label>
                                <input
                                    type="password"
                                    value={config.wgPrivateKey}
                                    onChange={e => setConfig({ ...config, wgPrivateKey: e.target.value })}
                                    className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none font-mono"
                                    placeholder="Insert Key from Setup Script"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-zinc-500 uppercase font-medium">Server Endpoint (IP:Port)</label>
                                <input
                                    type="text"
                                    value={config.wgEndpoint}
                                    onChange={e => setConfig({ ...config, wgEndpoint: e.target.value })}
                                    className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none font-mono"
                                    placeholder="e.g. 123.45.67.89:51820"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs text-zinc-500 uppercase font-medium">Server Public Key</label>
                                <input
                                    type="text"
                                    value={config.wgPublicKey}
                                    onChange={e => setConfig({ ...config, wgPublicKey: e.target.value })}
                                    className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none font-mono"
                                />
                            </div>

                            <div className="pt-4 border-t border-white/5 space-y-1">
                                <label className="text-xs text-zinc-500 uppercase font-medium flex gap-1 items-center">
                                    <Lock size={12} /> Anthropic API Key
                                </label>
                                <input
                                    type="password"
                                    value={config.anthropicKey}
                                    onChange={e => setConfig({ ...config, anthropicKey: e.target.value })}
                                    className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 outline-none font-mono"
                                    placeholder="sk-ant-..."
                                />
                            </div>
                        </div>

                        <div className="p-4 bg-zinc-900/50 flex justify-end">
                            <button
                                onClick={handleSave}
                                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                            >
                                <Save size={16} /> Save & Apply
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
