/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from 'react';
import { Chat, Message, User, ChatType } from '../types';
import {
  Search, Phone, Video, MoreVertical, Send, Paperclip, Smile, Mic,
  ChevronDown, Pin, Trash2, Edit2, Share2, Star, Calendar, Clock, CornerUpLeft,
  Check, CheckCheck, MapPin, FileText, Image as ImageIcon, Volume2, X, AlertCircle, MessageSquare
} from 'lucide-react';
import VoiceRecorder from './VoiceRecorder';
import { motion, AnimatePresence } from 'motion/react';

interface ChatModuleProps {
  chats: Chat[];
  messages: Message[];
  users: User[];
  currentUser: User;
  onSendMessage: (msg: Message) => void;
  onUpdateMessage: (msg: Message) => void;
  onDeleteMessage: (msgId: string, forEveryone: boolean) => void;
  onStartCall: (peerId: string, type: 'voice' | 'video') => void;
}

export default function ChatModule({
  chats,
  messages,
  users,
  currentUser,
  onSendMessage,
  onUpdateMessage,
  onDeleteMessage,
  onStartCall,
}: ChatModuleProps) {
  const [selectedChatId, setSelectedChatId] = useState<string>(chats[0]?.id || '');
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'private' | 'group' | 'starred'>('all');
  
  // Feature states
  const [replyingToMsg, setReplyingToMsg] = useState<Message | null>(null);
  const [editingMsg, setEditingMsg] = useState<Message | null>(null);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduleTime, setScheduleTime] = useState('');
  const [showForwardModal, setShowForwardModal] = useState<Message | null>(null);
  const [showEmojiMenuId, setShowEmojiMenuId] = useState<string | null>(null);
  const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);
  const [filterMessageQuery, setFilterMessageQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const activeChat = chats.find((c) => c.id === selectedChatId) || chats[0];

  // Auto select first chat if selectedChatId is empty and chats populated
  useEffect(() => {
    if (!selectedChatId && chats.length > 0) {
      setSelectedChatId(chats[0].id);
    }
  }, [chats, selectedChatId]);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, selectedChatId]);

  // Handle typing simulation
  useEffect(() => {
    if (inputText.length > 0) {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 2000);
      return () => clearTimeout(timer);
    } else {
      setIsTyping(false);
    }
  }, [inputText]);

  // Save drafts when changing chat
  useEffect(() => {
    return () => {
      // Draft handling
    };
  }, [selectedChatId]);

  // Filter chats
  const filteredChats = chats.filter((chat) => {
    const matchesSearch = chat.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (activeTab === 'private') return chat.type === 'private';
    if (activeTab === 'group') return chat.type === 'group' || chat.type === 'department' || chat.type === 'project';
    if (activeTab === 'starred') {
      const chatMsgs = messages.filter((m) => m.chatId === chat.id);
      return chatMsgs.some((m) => m.starredBy?.includes(currentUser.id));
    }
    return true;
  });

  const getChatPartner = (chat: Chat): User => {
    const partnerId = chat.members.find((id) => id !== currentUser.id) || '';
    return users.find((u) => u.id === partnerId) || currentUser;
  };

  const getChatMessages = (chatId: string) => {
    let msgs = messages.filter((m) => m.chatId === chatId);
    if (filterMessageQuery) {
      msgs = msgs.filter((m) => m.text.toLowerCase().includes(filterMessageQuery.toLowerCase()));
    }
    return msgs;
  };

  const activeMessages = getChatMessages(activeChat?.id);

  // Send Actions
  const handleSendText = () => {
    if (!inputText.trim() && !replyingToMsg) return;

    const scheduledDate = scheduleTime ? new Date(scheduleTime).toISOString() : undefined;

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      chatId: activeChat.id,
      senderId: currentUser.id,
      text: inputText,
      type: 'text',
      timestamp: new Date().toISOString(),
      status: 'sent',
      parentMessageId: replyingToMsg?.id || undefined,
      scheduledTime: scheduledDate,
    };

    onSendMessage(newMsg);
    setInputText('');
    setReplyingToMsg(null);
    setShowScheduler(false);
    setScheduleTime('');
  };

  const handleSendVoice = (audioUrl: string, duration: number) => {
    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      chatId: activeChat.id,
      senderId: currentUser.id,
      text: 'Voice Note',
      type: 'audio',
      fileUrl: audioUrl,
      voiceDuration: duration,
      timestamp: new Date().toISOString(),
      status: 'sent',
    };
    onSendMessage(newMsg);
    setShowVoiceRecorder(false);
  };

  const handleSendAttachment = (type: Message['type'], name: string, size?: string) => {
    const mockUrls = {
      image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600',
      document: '#',
      location: 'https://maps.google.com/?q=-6.175110,106.827120',
    };

    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      chatId: activeChat.id,
      senderId: currentUser.id,
      text: type === 'location' ? 'Lokasi Kantor TMS' : name,
      type,
      fileUrl: mockUrls[type as 'image' | 'document' | 'location'],
      fileName: type !== 'location' ? name : undefined,
      fileSize: size,
      timestamp: new Date().toISOString(),
      status: 'sent',
    };

    onSendMessage(newMsg);
    setAttachmentMenuOpen(false);
  };

  const handleEditSave = () => {
    if (!editingMsg || !inputText.trim()) return;
    onUpdateMessage({
      ...editingMsg,
      text: inputText,
      timestamp: new Date().toISOString(), // mark updated
    });
    setEditingMsg(null);
    setInputText('');
  };

  // Interactions
  const handleReact = (msg: Message, emoji: string) => {
    const reactions = { ...(msg.reactions || {}) };
    const userList = reactions[emoji] ? [...reactions[emoji]] : [];
    
    if (userList.includes(currentUser.id)) {
      // remove reaction
      reactions[emoji] = userList.filter((id) => id !== currentUser.id);
      if (reactions[emoji].length === 0) delete reactions[emoji];
    } else {
      // add reaction
      reactions[emoji] = [...userList, currentUser.id];
    }

    onUpdateMessage({ ...msg, reactions });
    setShowEmojiMenuId(null);
  };

  const handleToggleStar = (msg: Message) => {
    const starredBy = [...(msg.starredBy || [])];
    const index = starredBy.indexOf(currentUser.id);
    if (index > -1) {
      starredBy.splice(index, 1);
    } else {
      starredBy.push(currentUser.id);
    }
    onUpdateMessage({ ...msg, starredBy });
  };

  const handleForwardMessage = (chatId: string) => {
    if (!showForwardModal) return;
    const forwardedMsg: Message = {
      id: `msg_${Date.now()}`,
      chatId: chatId,
      senderId: currentUser.id,
      text: showForwardModal.text,
      type: showForwardModal.type,
      fileUrl: showForwardModal.fileUrl,
      fileName: showForwardModal.fileName,
      fileSize: showForwardModal.fileSize,
      isForwarded: true,
      timestamp: new Date().toISOString(),
      status: 'sent',
    };
    onSendMessage(forwardedMsg);
    setShowForwardModal(null);
  };

  const formatMessageTime = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const getStarredCount = (msg: Message) => {
    return msg.starredBy?.length || 0;
  };

  return (
    <div id="chat-module-container" className="flex-1 flex h-full bg-[#0F0F12] text-gray-100 overflow-hidden relative">
      
      {/* 1. LEFT COLUMN: Chat roster */}
      <div className="w-80 border-r border-white/5 flex flex-col h-full bg-[#121216] flex-shrink-0">
        {/* Search bar */}
        <div className="p-4 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari Percakapan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-gray-200 focus:ring-1 focus:ring-indigo-500 focus:outline-none placeholder:text-gray-500"
            />
          </div>
        </div>

        {/* Tab categorizations */}
        <div className="flex px-4 gap-1.5 border-b border-white/5 pb-2.5 flex-shrink-0">
          {(['all', 'private', 'group', 'starred'] as const).map((tab) => (
            <button
              key={tab}
              id={`tab-chat-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border uppercase tracking-wider transition-colors ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10 hover:text-gray-200'
              }`}
            >
              {tab === 'all' ? 'Semua' : tab === 'private' ? 'Pribadi' : tab === 'group' ? 'Tim' : 'Bintang'}
            </button>
          ))}
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto scrollbar-none divide-y divide-white/5 p-2 space-y-1">
          {filteredChats.map((chat) => {
            const partner = getChatPartner(chat);
            const isSelected = chat.id === activeChat?.id;
            const chatMsgs = messages.filter((m) => m.chatId === chat.id);
            const lastMsg = chatMsgs[chatMsgs.length - 1];

            return (
              <button
                key={chat.id}
                id={`btn-chat-item-${chat.id}`}
                onClick={() => {
                  setSelectedChatId(chat.id);
                  setReplyingToMsg(null);
                  setEditingMsg(null);
                  setInputText('');
                }}
                className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left transition-colors ${
                  isSelected ? 'bg-white/5 border border-white/10' : 'hover:bg-white/5'
                }`}
              >
                {/* Avatar */}
                <div className="relative flex-shrink-0 mt-0.5">
                  <img
                    src={chat.type === 'private' ? partner.avatar : 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=100'}
                    alt={chat.name}
                    className="w-11 h-11 rounded-full object-cover border border-white/5"
                  />
                  {chat.type === 'private' && (
                    <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#121216] ${
                      partner.onlineStatus === 'online' ? 'bg-emerald-500' :
                      partner.onlineStatus === 'away' ? 'bg-amber-500' : 'bg-slate-400'
                    }`} />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-0.5">
                    <h4 className="font-semibold text-xs md:text-sm text-gray-200 truncate leading-snug">
                      {chat.type === 'private' ? partner.name : chat.name}
                    </h4>
                    <span className="text-[10px] text-gray-450 font-mono">
                      {lastMsg ? formatMessageTime(lastMsg.timestamp) : ''}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-400 truncate leading-normal">
                    {chat.type !== 'private' && lastMsg ? (
                      <span className="font-semibold text-gray-300">
                        {(users.find((u) => u.id === lastMsg.senderId)?.name || 'Anda').split(' ')[0]}:{' '}
                      </span>
                    ) : null}
                    {lastMsg ? (
                      lastMsg.isDeletedForEveryone ? '🚫 Pesan dihapus' : lastMsg.text
                    ) : (
                      <span className="italic text-gray-500">Belum ada percakapan</span>
                    )}
                  </p>

                  <div className="flex gap-2 items-center mt-1">
                    {/* Badge Pill Type */}
                    <span className="text-[9px] bg-white/5 border border-white/5 font-bold tracking-wider text-gray-400 px-1.5 py-0.5 rounded uppercase scale-90 origin-left">
                      {chat.type}
                    </span>

                    {chat.unreadCount > 0 && (
                      <span className="ml-auto text-[10px] bg-indigo-600 text-white font-bold h-4.5 w-4.5 rounded-full flex items-center justify-center">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. CENTER COLUMN: Chat Dialogue Room */}
      {!activeChat ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#0F0F12] p-6 text-center">
          <MessageSquare className="w-16 h-16 text-slate-700 mb-4 animate-pulse" />
          <h3 className="font-display font-bold text-lg text-gray-200">Tidak Ada Percakapan Aktif</h3>
          <p className="text-xs text-gray-400 mt-2 max-w-sm">
            Silakan pilih percakapan dari kolom sebelah kiri, atau tunggu hingga data Firebase disinkronkan sepenuhnya.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col h-full bg-[#0F0F12] overflow-hidden">
          {/* Active Chat Header */}
        <div className="bg-[#121216]/50 backdrop-blur border-b border-white/5 px-6 py-3.5 flex justify-between items-center flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
            <img
              src={activeChat.type === 'private' ? getChatPartner(activeChat).avatar : 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=100'}
              alt={activeChat.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <h3 className="font-display font-semibold text-sm md:text-base text-gray-100 tracking-tight flex items-center gap-2">
                {activeChat.type === 'private' ? getChatPartner(activeChat).name : activeChat.name}
                {activeChat.type === 'private' && getChatPartner(activeChat).onlineStatus === 'online' && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </h3>
              <p className="text-[10px] md:text-xs text-gray-400 leading-none mt-0.5 truncate max-w-sm md:max-w-md">
                {activeChat.description || (activeChat.type === 'private' ? getChatPartner(activeChat).role : '')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Message Filter input toggle */}
            <div className="relative hidden md:block">
              <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Cari kata kunci percakapan..."
                value={filterMessageQuery}
                onChange={(e) => setFilterMessageQuery(e.target.value)}
                className="text-[10px] bg-white/5 border border-white/10 text-gray-200 rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-44 placeholder:text-gray-500"
              />
              {filterMessageQuery && (
                <button
                  id="btn-clear-msg-search"
                  onClick={() => setFilterMessageQuery('')}
                  className="absolute right-2 top-2 text-gray-400 hover:text-gray-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* CALL BUTTONS (only 1-1 support calling or simulated dialer) */}
            {activeChat.type === 'private' && (
              <>
                <button
                  id="btn-initiate-voice"
                  onClick={() => onStartCall(getChatPartner(activeChat).id, 'voice')}
                  className="p-2 bg-white/5 text-gray-300 border border-white/10 rounded-xl hover:bg-white/10 transition-colors"
                  title="Panggilan Suara"
                >
                  <Phone className="w-4 h-4" />
                </button>
                <button
                  id="btn-initiate-video"
                  onClick={() => onStartCall(getChatPartner(activeChat).id, 'video')}
                  className="p-2 bg-[#4f46e5]/20 text-indigo-400 border border-[#4f46e5]/30 rounded-xl hover:bg-[#4f46e5]/30 transition-colors"
                  title="Panggilan Video"
                >
                  <Video className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Message Stream */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-none"
        >
          {activeMessages.map((msg) => {
            const isMe = msg.senderId === currentUser.id;
            const sender = users.find((u) => u.id === msg.senderId);
            const isDeleted = msg.isDeletedForEveryone;

            // Find parent message for thread representation
            const parentMsg = msg.parentMessageId ? messages.find(m => m.id === msg.parentMessageId) : null;

            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] md:max-w-[70%] group relative ${
                  isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Sender Avatar */}
                {!isMe && (
                  <img
                    src={sender?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                    alt={sender?.name}
                    className="w-8 h-8 rounded-full object-cover mt-1"
                  />
                )}

                {/* Bubble Container */}
                <div className="flex flex-col relative">
                  {/* Sender Name if Group Chat */}
                  {!isMe && activeChat.type !== 'private' && (
                    <span className="text-[10px] font-bold text-slate-500 mb-1 ml-1">
                      {sender?.name} • {sender?.role}
                    </span>
                  )}

                  {/* Thread reply header preview inside bubble */}
                  {parentMsg && (
                    <div className="bg-slate-200/50 border-l-4 border-indigo-500 text-[10px] rounded-t-xl px-2.5 py-1.5 mb-[-4px] select-none text-slate-600">
                      <span className="font-bold flex items-center gap-1">
                        <CornerUpLeft className="w-3 h-3" /> Membalas ke {(users.find(u => u.id === parentMsg.senderId)?.name || 'Anda').split(' ')[0]}
                      </span>
                      <p className="truncate mt-0.5">{parentMsg.text}</p>
                    </div>
                  )}

                  {/* Core bubble style */}
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-xs md:text-sm shadow-sm ${
                      isDeleted
                        ? 'bg-white/5 border border-white/10 text-gray-500 italic'
                        : isMe
                        ? 'bg-[#4f46e5] text-white rounded-tr-none'
                        : 'bg-[#1A1A1E] border border-white/5 rounded-tl-none text-gray-100'
                    }`}
                  >
                    {/* Forwarded label */}
                    {msg.isForwarded && (
                      <span className="text-[9px] font-semibold text-indigo-400 tracking-wider uppercase flex items-center gap-1 mb-1 bg-indigo-500/10 px-1.5 py-0.5 rounded-md w-fit">
                        <Share2 className="w-2.5 h-2.5" /> Diteruskan
                      </span>
                    )}

                    {/* RENDER CONTENT BY MESSAGE TYPE */}
                    {isDeleted ? (
                      <span>🚫 {msg.text}</span>
                    ) : msg.type === 'document' ? (
                      <div className="flex items-center gap-3 bg-black/10 border border-white/10 rounded-xl p-2.5">
                        <FileText className="w-8 h-8 text-indigo-400" />
                        <div>
                          <p className="font-semibold text-xs truncate max-w-[150px]">{msg.fileName}</p>
                          <p className="text-[10px] opacity-70">{msg.fileSize}</p>
                        </div>
                      </div>
                    ) : msg.type === 'image' ? (
                      <div className="space-y-1.5">
                        <img src={msg.fileUrl} alt={msg.text} className="rounded-xl max-h-48 object-cover w-full shadow-inner" />
                        <p className="text-xs">{msg.text}</p>
                      </div>
                    ) : msg.type === 'location' ? (
                      <div className="space-y-2">
                        <div className="rounded-xl overflow-hidden border border-slate-200 max-h-36 relative">
                          <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=400" className="w-full object-cover h-24" />
                          <div className="absolute inset-0 bg-slate-900/35 flex items-center justify-center">
                            <MapPin className="w-8 h-8 text-red-500 drop-shadow animate-bounce" />
                          </div>
                        </div>
                        <a href={msg.fileUrl} target="_blank" rel="noreferrer" className="text-[11px] underline flex items-center gap-1 font-semibold text-indigo-400">
                          Lihat di Google Maps
                        </a>
                      </div>
                    ) : msg.type === 'audio' ? (
                      <div className="flex items-center gap-2 bg-slate-900 text-slate-100 rounded-xl p-2.5">
                        <Volume2 className="w-6 h-6 text-emerald-400 animate-pulse" />
                        <div>
                          <p className="font-semibold text-[10px] text-emerald-400">Voice Note</p>
                          <p className="text-[9px] text-slate-400">{msg.voiceDuration} detik • Berhasil direkam</p>
                        </div>
                      </div>
                    ) : (
                      /* Text default */
                      <p className="leading-relaxed break-words whitespace-pre-line">{msg.text}</p>
                    )}

                    {/* Metadata line (time, ticks, stars) */}
                    <div className="flex items-center justify-end gap-1.5 mt-2 text-[10px] opacity-70">
                      <span>{formatMessageTime(msg.timestamp)}</span>
                      {isMe && !isDeleted && (
                        <span>
                          {msg.status === 'read' ? (
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-300" />
                          ) : msg.status === 'delivered' ? (
                            <CheckCheck className="w-3.5 h-3.5 text-slate-300" />
                          ) : (
                            <Check className="w-3.5 h-3.5 text-slate-300" />
                          )}
                        </span>
                      )}
                      {getStarredCount(msg) > 0 && (
                        <span className="flex items-center gap-0.5 text-yellow-400 font-bold">
                          <Star className="w-3 h-3 fill-yellow-400" /> {getStarredCount(msg)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Render Message Reactions (grouped) */}
                  {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1 ml-1.5">
                      {Object.entries(msg.reactions).map(([emoji, usersArr]) => {
                        if (usersArr.length === 0) return null;
                        const hasReacted = usersArr.includes(currentUser.id);
                        return (
                          <button
                            key={emoji}
                            onClick={() => handleReact(msg, emoji)}
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold flex items-center gap-1 transition-all ${
                              hasReacted
                                ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400'
                                : 'bg-white/5 border-white/10 text-gray-450 hover:bg-white/10'
                            }`}
                          >
                            <span>{emoji}</span>
                            <span>{usersArr.length}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Float Hover Actions Panel */}
                {!isDeleted && (
                  <div className={`absolute top-0 opacity-0 group-hover:opacity-100 flex items-center gap-1 bg-[#121216] border border-white/10 shadow-md rounded-xl p-1 z-10 transition-opacity ${
                    isMe ? 'right-full mr-2' : 'left-full ml-2'
                  }`}>
                    {/* Fast Reply */}
                    <button
                      id={`btn-reply-msg-${msg.id}`}
                      onClick={() => setReplyingToMsg(msg)}
                      className="p-1.5 text-gray-400 hover:text-indigo-400 rounded-lg hover:bg-white/5"
                      title="Balas (Thread)"
                    >
                      <CornerUpLeft className="w-3.5 h-3.5" />
                    </button>

                    {/* Star */}
                    <button
                      id={`btn-star-msg-${msg.id}`}
                      onClick={() => handleToggleStar(msg)}
                      className={`p-1.5 rounded-lg hover:bg-white/5 ${
                        msg.starredBy?.includes(currentUser.id) ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'
                      }`}
                      title="Beri Bintang"
                    >
                      <Star className={`w-3.5 h-3.5 ${msg.starredBy?.includes(currentUser.id) ? 'fill-yellow-500' : ''}`} />
                    </button>

                    {/* Emoji menu selector */}
                    <div className="relative">
                      <button
                        id={`btn-emoji-toggle-${msg.id}`}
                        onClick={() => setShowEmojiMenuId(showEmojiMenuId === msg.id ? null : msg.id)}
                        className="p-1.5 text-gray-400 hover:text-indigo-400 rounded-lg hover:bg-white/5"
                        title="Reaction"
                      >
                        <Smile className="w-3.5 h-3.5" />
                      </button>
                      
                      {showEmojiMenuId === msg.id && (
                        <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-[#121216] border border-white/10 rounded-full shadow-xl px-2 py-1 flex items-center gap-1.5 z-20">
                          {['👍', '❤️', '😂', '😮', '😢', '🙌', '📌'].map((emoji) => (
                            <button
                              key={emoji}
                              onClick={() => handleReact(msg, emoji)}
                              className="text-sm hover:scale-125 transition-transform"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Forward */}
                    <button
                      id={`btn-forward-msg-${msg.id}`}
                      onClick={() => setShowForwardModal(msg)}
                      className="p-1.5 text-gray-400 hover:text-indigo-400 rounded-lg hover:bg-white/5"
                      title="Teruskan"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Edit & Delete (only if me) */}
                    {isMe && (
                      <>
                        <button
                          id={`btn-edit-msg-${msg.id}`}
                          onClick={() => {
                            setEditingMsg(msg);
                            setInputText(msg.text);
                          }}
                          className="p-1.5 text-gray-400 hover:text-indigo-400 rounded-lg hover:bg-white/5"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`btn-delete-msg-${msg.id}`}
                          onClick={() => onDeleteMessage(msg.id, true)}
                          className="p-1.5 text-gray-400 hover:text-red-400 rounded-lg hover:bg-white/5"
                          title="Hapus untuk Semua"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing simulation */}
          {isTyping && (
            <div className="flex gap-2 items-center text-[10px] text-slate-400 italic">
              <span>{currentUser.name} sedang mengetik</span>
              <div className="flex gap-0.5">
                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-100" />
                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-200" />
                <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-300" />
              </div>
            </div>
          )}
        </div>

        {/* Replying Thread Alert Banner */}
        {replyingToMsg && (
          <div className="bg-indigo-950/40 border-t border-indigo-500/10 px-6 py-2 flex items-center justify-between text-xs text-indigo-350 animate-fade-in flex-shrink-0">
            <div className="flex items-center gap-2">
              <CornerUpLeft className="w-4 h-4 text-indigo-400" />
              <span>
                Membalas ke{' '}
                <strong>{(users.find((u) => u.id === replyingToMsg.senderId)?.name || 'Anda').split(' ')[0]}</strong>:{' '}
                <span className="italic">"{replyingToMsg.text}"</span>
              </span>
            </div>
            <button
              id="btn-cancel-reply"
              onClick={() => setReplyingToMsg(null)}
              className="p-1 text-indigo-400 hover:text-indigo-350"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Editing Alert Banner */}
        {editingMsg && (
          <div className="bg-amber-950/30 border-t border-amber-500/10 px-6 py-2 flex items-center justify-between text-xs text-amber-300 animate-fade-in flex-shrink-0">
            <div className="flex items-center gap-2">
              <Edit2 className="w-4 h-4 text-amber-400" />
              <span>
                Mengedit pesan:{' '}
                <span className="italic">"{editingMsg.text}"</span>
              </span>
            </div>
            <button
              id="btn-cancel-edit"
              onClick={() => {
                setEditingMsg(null);
                setInputText('');
              }}
              className="p-1 text-amber-400 hover:text-amber-350"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input Control Box */}
        <div className="bg-[#121216]/80 backdrop-blur border-t border-white/5 px-6 py-4 flex-shrink-0 relative">
          
          {/* Audio Recorder Slot */}
          {showVoiceRecorder ? (
            <VoiceRecorder
              onSendVoice={handleSendVoice}
              onCancel={() => setShowVoiceRecorder(false)}
            />
          ) : (
            /* Regular input slot */
            <div className="flex items-center gap-3">
              {/* Add menu */}
              <div className="relative">
                <button
                  id="btn-attachments-menu"
                  onClick={() => setAttachmentMenuOpen(!attachmentMenuOpen)}
                  className="p-2.5 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl border border-white/10 transition-colors"
                  title="Bagikan File & Media"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                {attachmentMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setAttachmentMenuOpen(false)} />
                    <div className="absolute bottom-full left-0 mb-2 w-48 bg-[#121216] border border-white/10 rounded-xl shadow-xl p-1.5 z-50 text-[11px] font-semibold text-gray-300 animate-fade-in flex flex-col gap-0.5">
                      <button
                        id="btn-attach-image"
                        onClick={() => handleSendAttachment('image', 'desain_tms.png', '1.2 MB')}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 rounded-lg text-left text-gray-300"
                      >
                        <ImageIcon className="w-4 h-4 text-emerald-400" /> Foto / Gambar
                      </button>
                      <button
                        id="btn-attach-doc"
                        onClick={() => handleSendAttachment('document', 'Panduan_Instalasi_TMS.pdf', '3.5 MB')}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 rounded-lg text-left text-gray-300"
                      >
                        <FileText className="w-4 h-4 text-red-400" /> Dokumen PDF/Excel
                      </button>
                      <button
                        id="btn-attach-location"
                        onClick={() => handleSendAttachment('location', 'Lokasi Kantor', 'Live Maps')}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 rounded-lg text-left text-gray-300"
                      >
                        <MapPin className="w-4 h-4 text-sky-400" /> Share Lokasi (Maps)
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Text Input area */}
              <input
                type="text"
                placeholder={editingMsg ? 'Ubah pesan Anda...' : 'Ketik pesan Anda disini...'}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    editingMsg ? handleEditSave() : handleSendText();
                  }
                }}
                className="flex-1 text-xs md:text-sm px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-100 placeholder:text-gray-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />

              {/* Quick controls (Voice Note, Scheduler) */}
              <div className="flex items-center gap-2">
                
                {/* Scheduler (only if not editing) */}
                {!editingMsg && (
                  <div className="relative">
                    <button
                      id="btn-scheduler-toggle"
                      onClick={() => setShowScheduler(!showScheduler)}
                      className={`p-2.5 border rounded-xl transition-colors ${
                        showScheduler || scheduleTime
                          ? 'bg-amber-950/40 border-amber-500/30 text-amber-450'
                          : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'
                      }`}
                      title="Jadwalkan Pesan"
                    >
                      <Clock className="w-4 h-4" />
                    </button>

                    {showScheduler && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowScheduler(false)} />
                        <div className="absolute bottom-full right-0 mb-2 w-56 bg-[#121216] border border-white/10 rounded-xl shadow-xl p-3 z-50 text-[11px] animate-fade-in text-gray-100">
                          <label className="block font-bold text-gray-300 mb-1.5 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-amber-450" /> Atur Jadwal Kirim
                          </label>
                          <input
                            type="datetime-local"
                            value={scheduleTime}
                            onChange={(e) => setScheduleTime(e.target.value)}
                            className="w-full text-[10px] p-2 bg-white/5 border border-white/10 text-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 mb-2"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              id="btn-clear-schedule"
                              onClick={() => {
                                setScheduleTime('');
                                setShowScheduler(false);
                              }}
                              className="px-2 py-1 text-gray-450 hover:text-gray-200 border border-white/10 rounded-lg text-[9px]"
                            >
                              Reset
                            </button>
                            <button
                              id="btn-save-schedule"
                              onClick={() => setShowScheduler(false)}
                              className="px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[9px]"
                            >
                              Simpan
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Voice Note (only if no text input) */}
                {!inputText.trim() && !editingMsg ? (
                  <button
                    id="btn-init-voice-note"
                    onClick={() => setShowVoiceRecorder(true)}
                    className="p-2.5 bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-450 rounded-xl border border-emerald-500/20 transition-colors"
                    title="Rekam Voice Note"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                ) : (
                  /* Send/Save */
                  <button
                    id="btn-submit-message"
                    onClick={editingMsg ? handleEditSave : handleSendText}
                    className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition-all active:scale-95"
                    title={editingMsg ? 'Simpan Revisi' : 'Kirim'}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* 3. FORWARD MESSAGE MODAL DIALOG */}
      <AnimatePresence>
        {showForwardModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForwardModal(null)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121216] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-5 z-10 relative text-gray-200"
            >
              <h3 className="font-display font-bold text-sm md:text-base text-gray-100 mb-4 flex items-center gap-2">
                <Share2 className="w-4.5 h-4.5 text-indigo-400" /> Teruskan Pesan Ke...
              </h3>

              <div className="bg-white/5 border border-white/5 rounded-xl p-3 mb-4 text-xs italic text-gray-400 line-clamp-2">
                "{showForwardModal.text}"
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto scrollbar-none divide-y divide-white/5">
                {chats.map((chat) => (
                  <button
                    key={chat.id}
                    id={`btn-forward-to-${chat.id}`}
                    onClick={() => handleForwardMessage(chat.id)}
                    className="w-full flex items-center gap-3 py-2.5 text-left hover:bg-white/5 rounded-lg px-2 transition-colors"
                  >
                    <img
                      src={chat.type === 'private' ? getChatPartner(chat).avatar : 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=100'}
                      alt={chat.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-xs font-semibold text-gray-200">{chat.type === 'private' ? getChatPartner(chat).name : chat.name}</p>
                      <p className="text-[10px] text-gray-450 uppercase tracking-wider">{chat.type}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-3 mt-4 border-t border-white/5">
                <button
                  id="btn-cancel-forward"
                  onClick={() => setShowForwardModal(null)}
                  className="px-4 py-2 border border-white/10 hover:bg-white/10 text-gray-300 rounded-lg text-xs font-semibold"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
