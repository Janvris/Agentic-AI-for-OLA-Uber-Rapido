import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, X, ChevronDown, Zap, Wrench, ChevronRight } from 'lucide-react';
import { chatWithAgent } from '../lib/api';
import type { ChatMessage, ToolCall } from '../types';
import { nanoid } from '../lib/utils';

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </div>
  );
}

function ToolCallCard({ toolCall }: { toolCall: ToolCall }) {
  const [expanded, setExpanded] = useState(false);
  const toolLabels: Record<string, string> = {
    get_uber_estimate: '🚗 Checking Uber prices',
    get_ola_estimate: '🟢 Checking Ola prices',
    get_rapido_estimate: '🟠 Checking Rapido prices',
    book_ride: '✅ Booking ride',
    cancel_ride: '❌ Cancelling ride',
    get_ride_status: '📍 Getting ride status',
  };

  return (
    <div className="mt-2 rounded-lg border border-white/10 bg-white/5 overflow-hidden text-xs">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-white/5 transition-colors"
      >
        <Wrench size={12} className="text-purple-400 shrink-0" />
        <span className="text-purple-300 font-medium flex-1">
          {toolLabels[toolCall.tool] || toolCall.tool}
        </span>
        <ChevronDown
          size={12}
          className={`text-white/40 transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>
      {expanded && (
        <div className="px-3 pb-2 space-y-1">
          <div className="text-white/40 font-mono">
            <span className="text-white/60">Input:</span>{' '}
            {JSON.stringify(toolCall.input, null, 2).slice(0, 120)}...
          </div>
        </div>
      )}
    </div>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mt-1">
          <Bot size={16} className="text-white" />
        </div>
      )}
      <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'bg-gradient-to-br from-purple-600 to-indigo-700 text-white rounded-tr-sm'
              : 'bg-white/[0.06] text-white/90 rounded-tl-sm border border-white/8'
          }`}
        >
          {msg.loading ? <TypingIndicator /> : msg.content}
        </div>
        {msg.tool_calls && msg.tool_calls.length > 0 && (
          <div className="w-full mt-1">
            {msg.tool_calls.map((tc, i) => (
              <ToolCallCard key={i} toolCall={tc} />
            ))}
          </div>
        )}
        <span className="text-white/25 text-[10px] mt-1 px-1">
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </motion.div>
  );
}

const SUGGESTIONS = [
  'Book cheapest ride from Koramangala to Indiranagar',
  'Find fastest ride to airport',
  'Compare bike vs auto options',
  'Book Ola Prime to MG Road',
];

export function AIAgentChat({ className = '' }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "👋 Hi! I'm **RideBot**, your AI ride assistant. I can compare prices across Uber, Ola & Rapido and book the best ride for you.\n\nTry: *\"Book cheapest ride from Koramangala to Indiranagar\"*",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: nanoid(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const loadingMsg: ChatMessage = {
      id: nanoid(),
      role: 'assistant',
      content: '',
      loading: true,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg, loadingMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const result = await chatWithAgent(text, sessionId);
      setSessionId(result.session_id);

      setMessages(prev => [
        ...prev.filter(m => !m.loading),
        {
          id: nanoid(),
          role: 'assistant',
          content: result.response,
          tool_calls: result.tool_calls,
          timestamp: result.timestamp,
        },
      ]);
    } catch {
      setMessages(prev => [
        ...prev.filter(m => !m.loading),
        {
          id: nanoid(),
          role: 'assistant',
          content: '⚠️ Connection error. Make sure the backend is running on port 8000.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  }, [sessionId, isTyping]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-indigo-700 shadow-xl flex items-center justify-center glow-purple"
          id="ai-chat-button"
        >
          <Bot size={24} className="text-white" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-[#0A0A0F]" />
        </motion.button>
      )}

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={`fixed bottom-6 right-6 z-50 w-[380px] h-[580px] glass-card flex flex-col overflow-hidden shadow-2xl ${className}`}
            style={{ boxShadow: '0 24px 80px rgba(0,0,0,0.5)' }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/8 bg-white/[0.03]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">RideBot AI</p>
                <p className="text-[11px] text-green-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                  Online · Claude AI
                </p>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <X size={16} className="text-white/60" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.map(msg => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="glass-card rounded-2xl rounded-tl-sm px-4 py-2 border border-white/8">
                    <TypingIndicator />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="px-3 pb-2 flex gap-2 overflow-x-auto">
                {SUGGESTIONS.slice(0, 2).map(s => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="shrink-0 text-[11px] px-3 py-1.5 rounded-full border border-purple-500/30 text-purple-300 hover:bg-purple-500/10 transition-colors flex items-center gap-1"
                  >
                    <Zap size={10} />
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="px-3 pb-3">
              <div className="flex gap-2 bg-white/5 rounded-xl border border-white/10 p-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me to book a ride..."
                  className="flex-1 bg-transparent text-sm text-white placeholder-white/30 outline-none px-2"
                  id="chat-input"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isTyping}
                  className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center disabled:opacity-40 transition-opacity"
                >
                  <Send size={14} className="text-white" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
