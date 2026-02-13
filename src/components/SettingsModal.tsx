import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save, Key, Server, Lock, Info, ChevronLeft, Globe, Terminal } from 'lucide-react'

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
    const [showInfo, setShowInfo] = useState(false)

    useEffect(() => {
        const saved = localStorage.getItem('hider_config')
        if (saved) setConfig(JSON.parse(saved))
    }, [])

    useEffect(() => {
        if (!isOpen) setShowInfo(false)
    }, [isOpen])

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
                                {showInfo ? (
                                    <>
                                        <button
                                            onClick={() => setShowInfo(false)}
                                            className="text-zinc-400 hover:text-white transition-colors"
                                        >
                                            <ChevronLeft size={18} />
                                        </button>
                                        <Info size={18} className="text-emerald-500" />
                                        Setup Guide
                                    </>
                                ) : (
                                    <>
                                        <Server size={18} className="text-blue-500" />
                                        Configuration
                                    </>
                                )}
                            </h3>
                            <div className="flex items-center gap-2">
                                {!showInfo && (
                                    <button
                                        onClick={() => setShowInfo(true)}
                                        className="text-zinc-500 hover:text-emerald-400 transition-colors p-1 rounded-lg hover:bg-white/5"
                                        title="How to get these values"
                                    >
                                        <Info size={18} />
                                    </button>
                                )}
                                <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors"><X size={18} /></button>
                            </div>
                        </div>

                        <AnimatePresence mode="wait">
                            {showInfo ? (
                                <motion.div
                                    key="info"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.2 }}
                                    className="p-5 space-y-4 max-h-[60vh] overflow-y-auto"
                                    style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}
                                >
                                    {/* WireGuard Client Private Key */}
                                    <div className="bg-zinc-900/80 border border-blue-500/20 rounded-xl p-4 space-y-2">
                                        <h4 className="text-sm font-semibold text-blue-400 flex items-center gap-2">
                                            <Key size={14} />
                                            WireGuard Client Private Key
                                        </h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            This is the private key for <span className="text-white font-medium">your client</span> (not the server). Generate it on your machine:
                                        </p>
                                        <div className="bg-black/50 rounded-lg p-3 font-mono text-xs text-emerald-400 flex items-start gap-2">
                                            <Terminal size={12} className="mt-0.5 shrink-0 text-zinc-600" />
                                            <div>
                                                <div className="text-zinc-500"># Generate a new key pair</div>
                                                <div>wg genkey | tee privatekey | wg pubkey &gt; publickey</div>
                                                <div className="mt-1 text-zinc-500"># View your private key</div>
                                                <div>cat privatekey</div>
                                            </div>
                                        </div>
                                        <p className="text-xs text-zinc-500">
                                            Copy the output of <code className="text-zinc-300 bg-black/30 px-1.5 py-0.5 rounded">cat privatekey</code> and paste it here. Keep this key secret!
                                        </p>
                                    </div>

                                    {/* Server Endpoint */}
                                    <div className="bg-zinc-900/80 border border-cyan-500/20 rounded-xl p-4 space-y-2">
                                        <h4 className="text-sm font-semibold text-cyan-400 flex items-center gap-2">
                                            <Globe size={14} />
                                            Server Endpoint
                                        </h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            This is the <span className="text-white font-medium">public IP address and port</span> of your WireGuard VPS server.
                                        </p>
                                        <div className="bg-black/50 rounded-lg p-3 font-mono text-xs text-emerald-400 flex items-start gap-2">
                                            <Terminal size={12} className="mt-0.5 shrink-0 text-zinc-600" />
                                            <div>
                                                <div className="text-zinc-500"># On your VPS, find the public IP</div>
                                                <div>curl ifconfig.me</div>
                                                <div className="mt-1 text-zinc-500"># Check the WireGuard listen port</div>
                                                <div>grep ListenPort /etc/wireguard/wg0.conf</div>
                                            </div>
                                        </div>
                                        <p className="text-xs text-zinc-500">
                                            Format: <code className="text-zinc-300 bg-black/30 px-1.5 py-0.5 rounded">IP:Port</code> — e.g. <code className="text-zinc-300 bg-black/30 px-1.5 py-0.5 rounded">203.0.113.1:51820</code>
                                        </p>
                                    </div>

                                    {/* Server Public Key */}
                                    <div className="bg-zinc-900/80 border border-violet-500/20 rounded-xl p-4 space-y-2">
                                        <h4 className="text-sm font-semibold text-violet-400 flex items-center gap-2">
                                            <Server size={14} />
                                            Server Public Key
                                        </h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            This is the <span className="text-white font-medium">public key of the WireGuard server</span>, not your client.
                                        </p>
                                        <div className="bg-black/50 rounded-lg p-3 font-mono text-xs text-emerald-400 flex items-start gap-2">
                                            <Terminal size={12} className="mt-0.5 shrink-0 text-zinc-600" />
                                            <div>
                                                <div className="text-zinc-500"># On your VPS, view the server's public key</div>
                                                <div>cat /etc/wireguard/publickey</div>
                                                <div className="mt-1 text-zinc-500"># Or derive it from the server's private key</div>
                                                <div>cat /etc/wireguard/privatekey | wg pubkey</div>
                                            </div>
                                        </div>
                                        <p className="text-xs text-zinc-500">
                                            This key is safe to share — it's the <span className="text-zinc-300">public</span> counterpart of the server's private key.
                                        </p>
                                    </div>

                                    {/* Anthropic API Key */}
                                    <div className="bg-zinc-900/80 border border-purple-500/20 rounded-xl p-4 space-y-2">
                                        <h4 className="text-sm font-semibold text-purple-400 flex items-center gap-2">
                                            <Lock size={14} />
                                            Anthropic API Key
                                        </h4>
                                        <p className="text-xs text-zinc-400 leading-relaxed">
                                            An API key from Anthropic to power the AI features. You'll need an Anthropic account.
                                        </p>
                                        <ol className="text-xs text-zinc-400 list-decimal list-inside space-y-1.5 ml-1">
                                            <li>Go to <span className="text-purple-300">console.anthropic.com</span></li>
                                            <li>Sign in or create an account</li>
                                            <li>Navigate to <span className="text-white font-medium">API Keys</span> in the sidebar</li>
                                            <li>Click <span className="text-white font-medium">Create Key</span> and copy it</li>
                                        </ol>
                                        <p className="text-xs text-zinc-500">
                                            The key starts with <code className="text-zinc-300 bg-black/30 px-1.5 py-0.5 rounded">sk-ant-</code>. Keep it secret and never share it publicly.
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => setShowInfo(false)}
                                        className="w-full bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                    >
                                        <ChevronLeft size={14} />
                                        Back to Configuration
                                    </button>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="config"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.2 }}
                                >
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
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
