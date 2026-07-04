/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Chat, Message, Task, TeamGroup, CallHistory, CallSession } from './types';
import {
  MOCK_USERS, MOCK_CHATS, MOCK_MESSAGES, MOCK_CALLS, MOCK_TASKS, MOCK_TEAMS
} from './data';
import ChatModule from './components/ChatModule';
import CallModule from './components/CallModule';
import TeamModule from './components/TeamModule';
import TaskModule from './components/TaskModule';
import UserSelector from './components/UserSelector';
import {
  MessageSquare, Phone, Users, Calendar, Settings, Bell,
  Bluetooth, ShieldAlert, Cpu, CheckSquare, Clock, BarChart3,
  HelpCircle, Sparkles, CheckCircle2, PhoneCall, Volume2, UserX, UserCheck,
  X, Video
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Core persistent states
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('tms_current_user');
    return saved ? JSON.parse(saved) : MOCK_USERS[0];
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('tms_users');
    return saved ? JSON.parse(saved) : MOCK_USERS;
  });

  const [chats, setChats] = useState<Chat[]>(() => {
    const saved = localStorage.getItem('tms_chats');
    return saved ? JSON.parse(saved) : MOCK_CHATS;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('tms_messages');
    return saved ? JSON.parse(saved) : MOCK_MESSAGES;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('tms_tasks');
    return saved ? JSON.parse(saved) : MOCK_TASKS;
  });

  const [teams, setTeams] = useState<TeamGroup[]>(() => {
    const saved = localStorage.getItem('tms_teams');
    return saved ? JSON.parse(saved) : MOCK_TEAMS;
  });

  const [callHistory, setCallHistory] = useState<CallHistory[]>(() => {
    const saved = localStorage.getItem('tms_calls');
    return saved ? JSON.parse(saved) : MOCK_CALLS;
  });

  // UI routing states
  const [activeTab, setActiveTab] = useState<'chat' | 'call' | 'team' | 'task' | 'settings'>('chat');
  const [activeCall, setActiveCall] = useState<CallSession | null>(null);
  const [toasts, setToasts] = useState<{ id: string; title: string; desc: string; type: 'info' | 'success' | 'call' }[]>([]);

  // Settings Panel Config States
  const [enableBluetooth, setEnableBluetooth] = useState(true);
  const [enableCallWaiting, setEnableCallWaiting] = useState(true);
  const [liveCaptionLang, setLiveCaptionLang] = useState('indonesia');

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('tms_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('tms_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('tms_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('tms_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('tms_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('tms_teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('tms_calls', JSON.stringify(callHistory));
  }, [callHistory]);

  // Toast helper
  const addToast = (title: string, desc: string, type: 'info' | 'success' | 'call' = 'info') => {
    const id = `toast_${Date.now()}`;
    setToasts((prev) => [...prev, { id, title, desc, type }]);
    if (type !== 'call') {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    }
  };

  // Switch Active User Persona
  const handleSelectUser = (user: User) => {
    setCurrentUser(user);
    addToast('Persona Berganti', `Sekarang Anda bertindak sebagai ${user.name} (${user.role})`, 'success');
  };

  // Message Sending & Automated AI Mock Responses
  const handleSendMessage = (msg: Message) => {
    setMessages((prev) => [...prev, msg]);

    // Clear unread counts for current chat
    setChats((prev) =>
      prev.map((c) => (c.id === msg.chatId ? { ...c, unreadCount: 0 } : c))
    );

    // AI Mock response generator for realistic interactive communication
    const chat = chats.find((c) => c.id === msg.chatId);
    if (!chat) return;

    const partnerId = chat.members.find((id) => id !== currentUser.id);
    if (!partnerId) return;

    const partnerUser = users.find((u) => u.id === partnerId);
    if (!partnerUser || partnerUser.onlineStatus === 'offline') return;

    // Simulate typing and response
    setTimeout(() => {
      // mark partner typing
      setUsers((prev) =>
        prev.map((u) => (u.id === partnerId ? { ...u, isTyping: true } : u))
      );

      // response sentences matching context
      const textResponses = [
        `Siap Pak ${currentUser.name.split(' ')[0]}. Saya akan segera tinjau kembali arsitektur diagram WebRTC-nya.`,
        `Dokumen revisi akan saya simpan di folder bersama Divisi Produksi ya.`,
        `Apakah kita perlu menjadwalkan video conference lanjutan siang ini untuk mematangkan milestones?`,
        `Oke terima kasih infonya, saya akan selesaikan checklist task Trello hari ini juga.`,
        `Format voice note tadi sudah jelas ya? Jika ada yang kurang, saya buatkan demo video singkat.`,
      ];

      const chosenReply = textResponses[Math.floor(Math.random() * textResponses.length)];

      setTimeout(() => {
        const replyMsg: Message = {
          id: `msg_${Date.now()}_reply`,
          chatId: msg.chatId,
          senderId: partnerId,
          text: chosenReply,
          type: 'text',
          timestamp: new Date().toISOString(),
          status: 'read',
        };

        setMessages((prev) => [...prev, replyMsg]);
        setUsers((prev) =>
          prev.map((u) => (u.id === partnerId ? { ...u, isTyping: false } : u))
        );

        // Notify in-app
        addToast(partnerUser.name, chosenReply, 'info');

        // Play subtle sound if API available
        try {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.frequency.setValueAtTime(880, audioCtx.currentTime); // high ping
          gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.15);
        } catch {}
      }, 2500);
    }, 1500);
  };

  const handleUpdateMessage = (updatedMsg: Message) => {
    setMessages((prev) => prev.map((m) => (m.id === updatedMsg.id ? updatedMsg : m)));
  };

  const handleDeleteMessage = (msgId: string, forEveryone: boolean) => {
    if (forEveryone) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? { ...m, text: 'Pesan ini telah dihapus oleh pengirim.', isDeletedForEveryone: true }
            : m
        )
      );
      addToast('Pesan Dihapus', 'Pesan berhasil dihapus untuk semua orang.', 'success');
    } else {
      // delete only for me
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      addToast('Pesan Dihapus', 'Pesan dihapus dari riwayat Anda.', 'info');
    }
  };

  // CALL OPERATIONS (Voice & Video)
  const handleStartCall = (peerId: string, type: 'voice' | 'video') => {
    const session: CallSession = {
      id: `call_${Date.now()}`,
      type,
      direction: 'outgoing',
      status: 'connecting',
      peerId,
      timestamp: new Date().toISOString(),
      duration: 0,
      isMuted: false,
      isCameraOff: false,
      isScreenSharing: false,
      isBackgroundBlurred: false,
      isRecorded: false,
    };
    setActiveCall(session);
  };

  const handleSimulateIncomingCall = (peerId: string, type: 'voice' | 'video') => {
    const session: CallSession = {
      id: `call_${Date.now()}`,
      type,
      direction: 'incoming',
      status: 'ringing',
      peerId,
      timestamp: new Date().toISOString(),
      duration: 0,
      isMuted: false,
      isCameraOff: false,
      isScreenSharing: false,
      isBackgroundBlurred: false,
      isRecorded: false,
    };
    setActiveCall(session);
    addToast('Panggilan Masuk', `${users.find(u => u.id === peerId)?.name} menelepon Anda...`, 'call');
  };

  const handleEndCall = (callDuration: number, recordedUrl?: string) => {
    if (!activeCall) return;

    // Save to historic call log
    const newLog: CallHistory = {
      id: `hist_${Date.now()}`,
      type: activeCall.type,
      direction: callDuration > 0 ? (activeCall.direction === 'incoming' ? 'incoming' : 'outgoing') : 'missed',
      peerId: activeCall.peerId,
      timestamp: new Date().toISOString(),
      duration: callDuration,
      recordedUrl,
    };

    setCallHistory((prev) => [newLog, ...prev]);
    setActiveCall(null);
    addToast('Panggilan Berakhir', `Durasi: ${Math.floor(callDuration / 60)}m ${callDuration % 60}s`, 'info');
  };

  // TASKS & BOARD MANIPULATION
  const handleAddTask = (task: Task) => {
    setTasks((prev) => [task, ...prev]);
    addToast('Tugas Ditambahkan', `"${task.title}" berhasil disematkan ke Trello Board.`, 'success');
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    addToast('Tugas Dihapus', 'Tugas berhasil dilepas dari papan.', 'info');
  };

  // TEAM / DIVISION OPERATIONS
  const handleAddTeam = (team: TeamGroup) => {
    setTeams((prev) => [team, ...prev]);
    addToast('Grup Tim Ditambahkan', `Grup ${team.name} (${team.code}) berhasil dibentuk.`, 'success');
  };

  const handleUpdateTeam = (updatedTeam: TeamGroup) => {
    setTeams((prev) => prev.map((t) => (t.id === updatedTeam.id ? updatedTeam : t)));
    addToast('Grup Diperbarui', `Perubahan hak izin atau keanggotaan berhasil disimpan.`, 'success');
  };

  return (
    <div id="tms-app-layout" className="flex flex-col lg:flex-row h-screen w-screen overflow-hidden bg-[#09090B] font-sans text-gray-100 antialiased">
      
      {/* Toast Notification Container */}
      <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="pointer-events-auto bg-slate-900 text-slate-100 rounded-2xl p-4 shadow-2xl border border-slate-800 flex gap-3 items-start"
            >
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                <Bell className="w-4 h-4 animate-swing" />
              </div>
              <div className="flex-1">
                <h4 className="text-xs font-bold font-display">{toast.title}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{toast.desc}</p>
                {toast.type === 'call' && (
                  <div className="flex gap-2 mt-3">
                    <button
                      id="btn-toast-decline"
                      onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                      className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white font-semibold text-[10px] rounded-lg"
                    >
                      Abaikan
                    </button>
                    <button
                      id="btn-toast-accept"
                      onClick={() => {
                        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
                        if (activeCall) activeCall.status = 'connecting';
                      }}
                      className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-[10px] rounded-lg"
                    >
                      Jawab
                    </button>
                  </div>
                )}
              </div>
              <button
                id={`btn-close-toast-${toast.id}`}
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-slate-500 hover:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 1. LEFT NAVIGATION RAIL (Desktop) */}
      <aside className="hidden lg:flex flex-col justify-between items-center w-20 bg-[#121216] border-r border-white/5 py-6 text-slate-400 flex-shrink-0 z-20">
        <div className="flex flex-col items-center gap-8 w-full">
          {/* Main Logo Branding */}
          <div className="w-11 h-11 bg-indigo-600 hover:bg-indigo-700 rounded-2xl flex items-center justify-center text-white font-display font-black tracking-tighter text-lg shadow-lg shadow-indigo-600/30">
            TMS
          </div>

          {/* Navigation Items */}
          <nav className="flex flex-col gap-2 w-full px-2">
            {(['chat', 'call', 'team', 'task', 'settings'] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  id={`rail-tab-${tab}`}
                  onClick={() => setActiveTab(tab)}
                  className={`relative p-3.5 rounded-xl transition-all flex items-center justify-center group ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'hover:bg-slate-900 hover:text-slate-200'
                  }`}
                  title={tab.toUpperCase()}
                >
                  {tab === 'chat' && <MessageSquare className="w-5 h-5" />}
                  {tab === 'call' && <Phone className="w-5 h-5" />}
                  {tab === 'team' && <Users className="w-5 h-5" />}
                  {tab === 'task' && <Calendar className="w-5 h-5" />}
                  {tab === 'settings' && <Settings className="w-5 h-5" />}
                  
                  {/* Tooltip */}
                  <span className="absolute left-full ml-4 px-2.5 py-1.5 bg-slate-900 border border-slate-800 text-slate-100 text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl pointer-events-none z-30">
                    {tab === 'chat' ? 'Dashboard Chat' : tab === 'call' ? 'Call Center' : tab === 'team' ? 'Daftar Divisi' : tab === 'task' ? 'Kanban Board' : 'Atur Prefs'}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Persona profile */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full border-2 border-indigo-500 object-cover"
              title={`${currentUser.name} (${currentUser.role})`}
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950" />
          </div>
        </div>
      </aside>

      {/* 2. DYNAMIC WORKSPACE BODY */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative pb-16 lg:pb-0">
        
        {/* UPPER STATUS BAR (Displays switch user, simulate calls) */}
        <header className="bg-[#121216] border-b border-white/5 px-6 py-3 flex flex-row items-center justify-between flex-shrink-0 z-10 gap-3">
          <div className="flex items-center gap-3">
            <h1 className="font-display font-black text-lg tracking-tight text-gray-100 lg:hidden">
              TMS Workspace
            </h1>
            <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-gray-400">
              <Cpu className="w-4 h-4 text-indigo-500" />
              <span>Multi-Tenant Node Active: <strong className="text-gray-200">TMS-v2-STABLE</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Simulate Trigger Panel */}
            <div className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl">
              <span className="text-[10px] font-bold text-gray-400 px-2 uppercase tracking-wide">
                Simulasi Call:
              </span>
              <button
                id="btn-sim-voice-call"
                onClick={() => handleSimulateIncomingCall('user_andi', 'voice')}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 hover:text-indigo-400 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all"
              >
                <PhoneCall className="w-3 h-3 text-emerald-500" /> Suara (Andi)
              </button>
              <button
                id="btn-sim-video-call"
                onClick={() => handleSimulateIncomingCall('user_citra', 'video')}
                className="bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 hover:text-indigo-400 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all"
              >
                <PhoneCall className="w-3 h-3 text-indigo-500 animate-pulse" /> Video (Citra)
              </button>
            </div>

            {/* Float Persona Switcher */}
            <UserSelector
              users={users}
              currentUser={currentUser}
              onSelectUser={handleSelectUser}
            />
          </div>
        </header>

        {/* Tab Routing Renders */}
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute inset-0"
              >
                <ChatModule
                  chats={chats}
                  messages={messages}
                  users={users}
                  currentUser={currentUser}
                  onSendMessage={handleSendMessage}
                  onUpdateMessage={handleUpdateMessage}
                  onDeleteMessage={handleDeleteMessage}
                  onStartCall={handleStartCall}
                />
              </motion.div>
            )}

            {activeTab === 'call' && (
              <motion.div
                key="call"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute inset-0 bg-[#0F0F12] p-6 flex flex-col overflow-y-auto scrollbar-none"
              >
                <div className="max-w-4xl mx-auto w-full space-y-6">
                  {/* Call Header */}
                  <div className="bg-[#121216] border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
                    <div>
                      <h2 className="font-display font-bold text-lg text-gray-100 tracking-tight flex items-center gap-2">
                        Panggilan & Konferensi (WebRTC)
                      </h2>
                      <p className="text-xs text-gray-400 mt-1">
                        Hubungi rekan kerja langsung via peer-to-peer audio/video dengan Firebase sebagai sinyal signaling server.
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <button
                        id="btn-simulate-voice-andi"
                        onClick={() => handleSimulateIncomingCall('user_andi', 'voice')}
                        className="px-3.5 py-2 bg-[#4f46e5] hover:bg-indigo-600 text-white rounded-xl font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-500/10"
                      >
                        <Volume2 className="w-4 h-4" /> Simulasikan Telepon Andi
                      </button>
                    </div>
                  </div>

                  {/* Call History table */}
                  <div className="bg-[#121216] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
                    <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                      <h3 className="font-display font-bold text-sm text-gray-200">
                        Riwayat Panggilan Terakhir
                      </h3>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                        P2P Logs
                      </span>
                    </div>

                    <div className="divide-y divide-white/5 text-xs md:text-sm text-gray-300">
                      {callHistory.length === 0 ? (
                        <div className="p-8 text-center text-slate-400">Belum ada riwayat telepon</div>
                      ) : (
                        callHistory.map((log) => {
                          const peer = users.find((u) => u.id === log.peerId);
                          const isMissed = log.direction === 'missed';

                          return (
                            <div
                              key={log.id}
                              className="px-6 py-3.5 flex items-center justify-between hover:bg-white/5 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={peer?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'}
                                  alt={peer?.name}
                                  className="w-9 h-9 rounded-full object-cover"
                                />
                                <div>
                                  <p className="font-semibold text-gray-100">{peer?.name}</p>
                                  <p className="text-[10px] text-gray-400 mt-0.5 leading-none">
                                    {peer?.role} • {new Date(log.timestamp).toLocaleString('id-ID')}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-6">
                                <div className="text-right">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${
                                    isMissed
                                      ? 'bg-red-950/40 text-red-400 border border-red-500/20'
                                      : log.direction === 'incoming'
                                      ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/20'
                                      : 'bg-indigo-950/40 text-indigo-400 border border-indigo-500/20'
                                  }`}>
                                    {isMissed ? 'Panggilan Tak Terjawab' : log.direction === 'incoming' ? 'Masuk' : 'Keluar'}
                                  </span>
                                  {!isMissed && (
                                    <p className="text-[10px] text-gray-400 mt-1 font-mono">
                                      Durasi: {Math.floor(log.duration / 60)}m {log.duration % 60}s
                                    </p>
                                  )}
                                </div>

                                <button
                                  id={`btn-recall-${log.id}`}
                                  onClick={() => handleStartCall(log.peerId, log.type)}
                                  className="p-2 border border-white/10 hover:bg-white/10 hover:text-indigo-400 rounded-xl transition-colors text-gray-400"
                                  title="Panggil Balik"
                                >
                                  {log.type === 'video' ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'team' && (
              <motion.div
                key="team"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute inset-0"
              >
                <TeamModule
                  teams={teams}
                  users={users}
                  currentUser={currentUser}
                  onAddTeam={handleAddTeam}
                  onUpdateTeam={handleUpdateTeam}
                />
              </motion.div>
            )}

            {activeTab === 'task' && (
              <motion.div
                key="task"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute inset-0"
              >
                <TaskModule
                  tasks={tasks}
                  users={users}
                  onAddTask={handleAddTask}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                />
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="absolute inset-0 bg-[#0F0F12] p-6 flex flex-col overflow-y-auto scrollbar-none"
              >
                <div className="max-w-3xl mx-auto w-full space-y-6 pb-12">
                  <div className="bg-[#121216] border border-white/5 rounded-2xl p-6 shadow-xl">
                    <h2 className="font-display font-bold text-lg text-gray-100 tracking-tight mb-2">
                      Pengaturan Komunikasi & Perangkat (TMS)
                    </h2>
                    <p className="text-xs text-gray-400 leading-normal mb-6">
                      Sesuaikan parameter modul WebRTC, integrasi headset, serta konfigurasi teks otomatis (live captions).
                    </p>

                    <div className="space-y-4">
                      {/* Bluetooth support toggle */}
                      <div className="flex justify-between items-center p-4 bg-white/5 border border-white/10 rounded-xl">
                        <div>
                          <p className="text-xs md:text-sm font-bold text-gray-200 flex items-center gap-1.5">
                            <Bluetooth className="w-4 h-4 text-indigo-500" /> Bluetooth Headset Support
                          </p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            Deteksi otomatis mikrofon/speaker nirkabel (Bluetooth A2DP/HFP profile).
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enableBluetooth}
                            onChange={(e) => setEnableBluetooth(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
                        </label>
                      </div>

                      {/* Call waiting toggle */}
                      <div className="flex justify-between items-center p-4 bg-white/5 border border-white/10 rounded-xl">
                        <div>
                          <p className="text-xs md:text-sm font-bold text-gray-200 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-indigo-500" /> Layanan Call Waiting
                          </p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            Izinkan sinyal panggilan masuk berbunyi pelan saat Anda sedang berada di video call lain.
                          </p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enableCallWaiting}
                            onChange={(e) => setEnableCallWaiting(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600" />
                        </label>
                      </div>

                      {/* Caption Language */}
                      <div className="flex justify-between items-center p-4 bg-white/5 border border-white/10 rounded-xl">
                        <div>
                          <p className="text-xs md:text-sm font-bold text-gray-200 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-indigo-500" /> Bahasa Live Caption (Subtitle)
                          </p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            Model speech-to-text bahasa utama untuk video call recording.
                          </p>
                        </div>
                        <select
                          value={liveCaptionLang}
                          onChange={(e) => setLiveCaptionLang(e.target.value)}
                          className="text-xs bg-[#0F0F12] border border-white/10 rounded-lg p-1.5 focus:outline-none text-gray-200"
                        >
                          <option value="indonesia">Bahasa Indonesia</option>
                          <option value="english">English (US)</option>
                          <option value="mandarin">Mandarin (Simp)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* System statistics */}
                  <div className="bg-[#121216] border border-white/5 rounded-2xl p-6 shadow-xl">
                    <h3 className="font-display font-bold text-sm md:text-base text-gray-200 mb-4 flex items-center gap-2">
                      <BarChart3 className="w-4.5 h-4.5 text-indigo-500" /> Statistik Penggunaan Tenant
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                      <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Pesan Terkirim</span>
                        <p className="text-base md:text-lg font-black text-gray-100 mt-1">{messages.length}</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Panggilan Selesai</span>
                        <p className="text-base md:text-lg font-black text-gray-100 mt-1">{callHistory.filter(c => c.duration > 0).length}</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Tim Dibentuk</span>
                        <p className="text-base md:text-lg font-black text-gray-100 mt-1">{teams.length}</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Task Completed</span>
                        <p className="text-base md:text-lg font-black text-gray-100 mt-1">
                          {tasks.filter(t => t.status === 'done').length}/{tasks.length}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* 3. BOTTOM NAVIGATION (Mobile Viewports Only) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#121216] border-t border-white/5 px-6 flex justify-between items-center text-slate-400 z-20 shadow-xl">
        {(['chat', 'call', 'team', 'task', 'settings'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              id={`nav-tab-mobile-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`flex flex-col items-center gap-1 transition-colors ${
                isActive ? 'text-indigo-400' : 'hover:text-slate-200'
              }`}
            >
              {tab === 'chat' && <MessageSquare className="w-5 h-5" />}
              {tab === 'call' && <Phone className="w-5 h-5" />}
              {tab === 'team' && <Users className="w-5 h-5" />}
              {tab === 'task' && <Calendar className="w-5 h-5" />}
              {tab === 'settings' && <Settings className="w-5 h-5" />}
              <span className="text-[9px] font-bold uppercase tracking-widest">{tab}</span>
            </button>
          );
        })}
      </nav>

      {/* Fullscreen WebRTC Call Room Session Overlay */}
      {activeCall && (
        <CallModule
          session={activeCall}
          peer={users.find((u) => u.id === activeCall.peerId) || users[1]}
          onEndCall={handleEndCall}
          currentUser={currentUser}
        />
      )}

    </div>
  );
}
