'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  MessageSquare,
  Search,
  Send,
  X,
  Clock,
  Phone,
  User,
  MoreVertical,
  ChevronLeft,
  Wifi,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Message, Customer } from '@/types'

type Conversation = {
  phone: string
  customer?: Customer
  lastMessage: Message
  unreadCount: number
}

export default function InboxPage() {
  const router = useRouter()
  const supabase = createClient()
  const [business, setBusiness] = useState<any>(null)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread' | 'ai'>('all')
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [aiEnabled, setAiEnabled] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch business and conversations
  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: businessData } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', user.id)
        .single()
      setBusiness(businessData)

      // Fetch all messages for this business
      const { data: allMessages } = await supabase
        .from('messages')
        .select('*')
        .eq('business_id', businessData.id)
        .order('created_at', { ascending: true })

      // Group by customer_phone
      const convMap = new Map<string, Conversation>()
      if (allMessages) {
        for (const msg of allMessages) {
          const phone = msg.customer_phone
          if (!convMap.has(phone)) {
            convMap.set(phone, {
              phone,
              lastMessage: msg,
              unreadCount: msg.read_at === null && msg.direction === 'inbound' ? 1 : 0,
            })
          } else {
            const conv = convMap.get(phone)!
            conv.lastMessage = msg
            if (msg.read_at === null && msg.direction === 'inbound') {
              conv.unreadCount++
            }
          }
        }
      }

      // Fetch customers for these phones
      const phones = Array.from(convMap.keys())
      if (phones.length > 0) {
        const { data: customers } = await supabase
          .from('customers')
          .select('*')
          .in('phone', phones)
        
        if (customers) {
          for (const conv of Array.from(convMap.values())) {
            const cust = customers.find(c => c.phone === conv.phone)
            if (cust) conv.customer = cust
          }
        }
      }

      // Convert to array and sort by last message time
      const convs = Array.from(convMap.values())
        .sort((a, b) => new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime())
      setConversations(convs)
    }

    fetchData()
  }, [])

  // Fetch messages when conversation selected
  useEffect(() => {
    async function fetchMessages() {
      if (!selectedPhone || !business) return

      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .eq('business_id', business.id)
        .eq('customer_phone', selectedPhone)
        .order('created_at', { ascending: true })
      setMessages(msgs || [])

      // Mark as read
      await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('business_id', business.id)
        .eq('customer_phone', selectedPhone)
        .eq('direction', 'inbound')
        .is('read_at', null)
    }

    fetchMessages()
  }, [selectedPhone, business])

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Filter conversations
  const filteredConversations = conversations.filter(conv => {
    if (filter === 'unread' && conv.unreadCount === 0) return false
    if (filter === 'ai' && !conv.lastMessage.ai_handled) return false
    if (searchQuery) {
      const search = searchQuery.toLowerCase()
      const name = conv.customer?.name || conv.phone
      return name.includes(search) || conv.phone.includes(search)
    }
    return true
  })

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)

  // Send message
  async function handleSend() {
    if (!newMessage.trim() || !selectedPhone || !business || sending) return

    setSending(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('messages').insert({
      business_id: business.id,
      customer_phone: selectedPhone,
      body: newMessage,
      direction: 'outbound',
      channel: 'whatsapp',
      ai_handled: false,
    })

    setNewMessage('')
    setSending(false)

    // Refresh messages
    const { data: msgs } = await supabase
      .from('messages')
      .select('*')
      .eq('business_id', business.id)
      .eq('customer_phone', selectedPhone)
      .order('created_at', { ascending: true })
    setMessages(msgs || [])
  }

  function formatTime(dateStr: string) {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (mins < 1) return 'now'
    if (mins < 60) return `${mins}m`
    if (hours < 24) return `${hours}h`
    if (days < 7) return `${days}d`
    return date.toLocaleDateString()
  }

  return (
    <div data-theme="dark" dir="ltr" className="flex h-[calc(100vh-48px)]">
      {/* Left Panel */}
      <div className="w-80 border-r border-white/[0.06] flex flex-col md:flex hidden">
        {/* Header */}
        <div className="px-4 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white" style={{ fontFamily: "'Syne', sans-serif" }}>
              Inbox
            </h1>
            {totalUnread > 0 && (
              <span className="bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                {totalUnread}
              </span>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="px-4 py-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#141422] rounded-xl px-4 py-2.5 pl-10 text-sm text-white placeholder-white/25 outline-none"
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-4 pb-2 flex gap-2">
          {(['all', 'unread', 'ai'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full transition ${
                filter === f
                  ? 'bg-white/10 text-white'
                  : 'text-white/40 hover:text-white/60'
              }`}
            >
              {f === 'ai' ? 'AI' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare size={32} className="mx-auto text-white/10 mb-3" />
              <p className="text-white/25 text-sm">No conversations yet</p>
              <p className="text-white/15 text-xs mt-1">Customers will appear here</p>
            </div>
          ) : (
            filteredConversations.map(conv => (
              <div
                key={conv.phone}
                onClick={() => setSelectedPhone(conv.phone)}
                className={`px-4 py-3 cursor-pointer border-b border-white/5 transition ${
                  selectedPhone === conv.phone
                    ? 'bg-[rgba(0,180,255,0.06)] border-l-2 border-l-[#00B4FF]'
                    : 'hover:bg-white/3'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Unread dot */}
                  {conv.unreadCount > 0 && (
                    <div className="w-2 h-2 rounded-full bg-[#00B4FF]" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">
                      {conv.customer?.name || conv.phone}
                    </p>
                    <p className="text-xs text-white/40 truncate mt-0.5">
                      {conv.lastMessage.body}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/25">
                      {formatTime(conv.lastMessage.created_at)}
                    </p>
                    <p className="text-xs text-white/25 mt-0.5">
                      {conv.lastMessage.channel === 'whatsapp' ? 'WA' : 'SMS'}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col">
        {selectedPhone ? (
          <>
            {/* Top Bar */}
            <div className="px-6 py-4 border-b border-white/8 bg-[#0E0E1A] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedPhone(null)}
                  className="md:hidden text-white/40"
                >
                  <ChevronLeft size={20} />
                </button>
                <div>
                  <p className="text-white font-medium">
                    {conversations.find(c => c.phone === selectedPhone)?.customer?.name || selectedPhone}
                  </p>
                  <p className="text-xs text-white/40">{selectedPhone}</p>
                </div>
              </div>
              <button
                onClick={() => setAiEnabled(!aiEnabled)}
                className={`flex items-center gap-2 text-sm ${
                  aiEnabled ? 'text-green-400' : 'text-white/40'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${
                  aiEnabled ? 'bg-green-400' : 'bg-white/25'
                }`} />
                {aiEnabled ? 'AI Active' : 'AI Off'}
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.direction === 'inbound' ? 'items-start' : 'items-end'
                  }`}
                >
                  <div
                    className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm ${
                      msg.direction === 'inbound'
                        ? 'bg-[#1C1C30] rounded-tl-sm text-white'
                        : msg.ai_handled
                        ? 'bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] rounded-tr-sm text-white'
                        : 'bg-[#141422] text-white'
                    }`}
                  >
                    {msg.body}
                  </div>
                  <p className="text-xs text-white/25 mt-1">
                    {formatTime(msg.created_at)}
                    {msg.ai_handled && msg.direction === 'outbound' && (
                      <span className="ml-2 text-white/50">✦ AI</span>
                    )}
                  </p>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-4 border-t border-white/8 flex gap-3 items-center">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                className="flex-1 bg-[#141422] rounded-xl px-4 py-3 text-sm text-white placeholder-white/25 border border-white/8 focus:border-[#00B4FF] outline-none"
              />
              <button
                onClick={handleSend}
                disabled={!newMessage.trim() || sending}
                className="bg-gradient-to-r from-[#00B4FF] to-[#7B2FFF] rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center">
            <MessageSquare size={48} className="text-white/10 mb-3" />
            <p className="text-white/25 text-sm">Select a conversation</p>
            <p className="text-white/15 text-xs mt-1">
              Customers will appear here when they message you
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
