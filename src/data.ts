/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Chat, Message, Task, CallHistory, TeamGroup } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'user_me',
    name: 'Hanif (Anda)',
    email: 'hanzem1313@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    role: 'CEO & Founder',
    department: 'Direksi',
    onlineStatus: 'online',
  },
  {
    id: 'user_andi',
    name: 'Andi Supriadi',
    email: 'andi@tms.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    role: 'Production Head',
    department: 'Produksi',
    onlineStatus: 'online',
  },
  {
    id: 'user_budi',
    name: 'Budi Santoso',
    email: 'budi@tms.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
    role: 'HR Manager',
    department: 'HRD',
    onlineStatus: 'away',
    lastSeen: '10 menit lalu',
  },
  {
    id: 'user_citra',
    name: 'Citra Lestari',
    email: 'citra@tms.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces',
    role: 'Marketing Lead',
    department: 'Marketing',
    onlineStatus: 'online',
  },
  {
    id: 'user_diana',
    name: 'Diana Rahmawati',
    email: 'diana@tms.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces',
    role: 'Lead UI/UX Designer',
    department: 'Creative',
    onlineStatus: 'offline',
    lastSeen: 'Kemarin, 18:30',
  },
];

export const MOCK_CHATS: Chat[] = [
  {
    id: 'chat_andi',
    name: 'Andi Supriadi',
    type: 'private',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
    description: 'Production Head • Produksi',
    members: ['user_me', 'user_andi'],
    unreadCount: 0,
    isPinned: true,
  },
  {
    id: 'chat_produksi',
    name: 'Divisi Produksi',
    type: 'department',
    description: 'Saluran koordinasi resmi Divisi Produksi',
    members: ['user_me', 'user_andi', 'user_diana'],
    unreadCount: 2,
    departmentCode: 'PROD-DEPT',
  },
  {
    id: 'chat_marketing',
    name: 'Divisi Marketing',
    type: 'department',
    description: 'Saluran promosi dan peluncuran produk baru',
    members: ['user_me', 'user_citra', 'user_budi'],
    unreadCount: 0,
    departmentCode: 'MKT-DEPT',
  },
  {
    id: 'chat_apollo',
    name: 'Project Apollo 🚀',
    type: 'project',
    description: 'Grup kolaborasi pengembangan sistem TMS v2',
    members: ['user_me', 'user_andi', 'user_citra', 'user_diana'],
    unreadCount: 0,
    projectCode: 'PROJ-APOLLO',
    isPinned: true,
  },
  {
    id: 'chat_announcement',
    name: 'Pengumuman TMS Resmi',
    type: 'announcement',
    description: 'Informasi dan update resmi manajemen untuk seluruh divisi',
    members: ['user_me', 'user_andi', 'user_budi', 'user_citra', 'user_diana'],
    unreadCount: 1,
  },
];

export const MOCK_MESSAGES: Message[] = [
  {
    id: 'msg_1',
    chatId: 'chat_andi',
    senderId: 'user_andi',
    text: 'Halo Pak Hanif, apakah dokumen spesifikasi TMS v2 sudah selesai ditinjau?',
    type: 'text',
    timestamp: '2026-07-04T08:30:00-07:00',
    status: 'read',
    reactions: { '👍': ['user_me'] },
  },
  {
    id: 'msg_2',
    chatId: 'chat_andi',
    senderId: 'user_me',
    text: 'Sudah Andi. Secara umum isinya sangat bagus. Ada beberapa revisi minor di bagian WebRTC signaling saja.',
    type: 'text',
    timestamp: '2026-07-04T08:35:00-07:00',
    status: 'read',
  },
  {
    id: 'msg_3',
    chatId: 'chat_andi',
    senderId: 'user_andi',
    text: 'Baik Pak, ini saya kirimkan lampiran flowchart arsitekturnya dalam format PDF.',
    type: 'text',
    timestamp: '2026-07-04T08:36:00-07:00',
    status: 'read',
  },
  {
    id: 'msg_4',
    chatId: 'chat_andi',
    senderId: 'user_andi',
    text: 'Arsitektur Sinyal WebRTC',
    type: 'document',
    fileUrl: '#',
    fileName: 'WebRTC_Signaling_Flowchart.pdf',
    fileSize: '2.4 MB',
    timestamp: '2026-07-04T08:36:30-07:00',
    status: 'read',
  },
  {
    id: 'msg_5',
    chatId: 'chat_andi',
    senderId: 'user_me',
    text: 'Keren sekali visualisasinya! Tolong jelaskan detail flow panggilannya lewat voice note saja ya.',
    type: 'text',
    timestamp: '2026-07-04T08:40:00-07:00',
    status: 'read',
  },
  {
    id: 'msg_6',
    chatId: 'chat_andi',
    senderId: 'user_andi',
    text: 'Voice note penjelasan flow calling WebRTC',
    type: 'audio',
    fileUrl: 'https://codesandbox.io/mock-audio.mp3', // representation
    voiceDuration: 42,
    timestamp: '2026-07-04T08:42:00-07:00',
    status: 'read',
  },
  {
    id: 'msg_7',
    chatId: 'chat_produksi',
    senderId: 'user_diana',
    text: 'Teman-teman, untuk UI chat room di desktop sudah di-update di Figma ya. Silakan dicek.',
    type: 'text',
    timestamp: '2026-07-04T09:00:00-07:00',
    status: 'read',
  },
  {
    id: 'msg_8',
    chatId: 'chat_produksi',
    senderId: 'user_andi',
    text: 'Ini screenshot dashboard sementara yang baru dideploy.',
    type: 'image',
    fileUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&fit=crop',
    fileName: 'tms_preview.jpg',
    fileSize: '450 KB',
    timestamp: '2026-07-04T09:05:00-07:00',
    status: 'delivered',
  },
  {
    id: 'msg_9',
    chatId: 'chat_announcement',
    senderId: 'user_budi',
    text: '📢 [PENGUMUMAN RESMI] Rapat koordinasi bulanan seluruh jajaran TMS akan diadakan hari Senin depan pukul 09:00 WIB via modul Video Call TMS. Kehadiran bersifat wajib.',
    type: 'text',
    timestamp: '2026-07-04T07:00:00-07:00',
    status: 'read',
    starredBy: ['user_me'],
    reactions: { '🙌': ['user_me', 'user_andi', 'user_citra'], '📌': ['user_me'] },
  }
];

export const MOCK_CALLS: CallHistory[] = [
  {
    id: 'call_1',
    type: 'voice',
    direction: 'incoming',
    peerId: 'user_andi',
    timestamp: '2026-07-04T08:45:00-07:00',
    duration: 182, // 3m 2s
  },
  {
    id: 'call_2',
    type: 'video',
    direction: 'outgoing',
    peerId: 'user_citra',
    timestamp: '2026-07-03T14:20:00-07:00',
    duration: 645, // 10m 45s
  },
  {
    id: 'call_3',
    type: 'voice',
    direction: 'missed',
    peerId: 'user_budi',
    timestamp: '2026-07-03T11:05:00-07:00',
    duration: 0,
  }
];

export const MOCK_TASKS: Task[] = [
  {
    id: 'task_1',
    title: 'Desain Wireframe Call Room UI',
    description: 'Membuat visual mockup video call lengkap dengan panel screen sharing, picture-in-picture, dan raise hand.',
    status: 'done',
    priority: 'high',
    dueDate: '2026-07-03',
    assignees: ['user_diana'],
    subtasks: [
      { id: 'sub_1', title: 'Layout desktop 1 vs 1', completed: true },
      { id: 'sub_2', title: 'Grid view video call grup', completed: true },
      { id: 'sub_3', title: 'Simbol indikator mic & sound', completed: true },
    ],
    createdAt: '2026-07-01',
  },
  {
    id: 'task_2',
    title: 'Integrasi WebRTC Audio/Video Engine',
    description: 'Mengintegrasikan local stream, RTCPeerConnection, dan Firebase signaling untuk menyambungkan suara & kamera.',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2026-07-06',
    assignees: ['user_me', 'user_andi'],
    subtasks: [
      { id: 'sub_4', title: 'Sinyal pertukaran SDP Offer/Answer', completed: true },
      { id: 'sub_5', title: 'Ice candidate gathering', completed: false },
      { id: 'sub_6', title: 'Simulasi koneksi peer-to-peer', completed: true },
    ],
    createdAt: '2026-07-02',
  },
  {
    id: 'task_3',
    title: 'Implementasi Fitur Rekam Suara (Voice Note)',
    description: 'Membuat encoder audio untuk merekam pesan suara berformat Waveform dengan kecepatan play (1x, 1.5x, 2x).',
    status: 'todo',
    priority: 'medium',
    dueDate: '2026-07-10',
    assignees: ['user_andi'],
    subtasks: [
      { id: 'sub_7', title: 'Akses microphone API browser', completed: false },
      { id: 'sub_8', title: 'Visualisasi SVG Waveform real-time', completed: false },
      { id: 'sub_9', title: 'Playback audio controller (pitch/rate)', completed: false },
    ],
    createdAt: '2026-07-03',
  },
  {
    id: 'task_4',
    title: 'Penyusunan Materi Promosi TMS',
    description: 'Membuat rilis pers, flyer digital, dan video pendek demonstrasi keunggulan platform kolaborasi TMS.',
    status: 'todo',
    priority: 'low',
    dueDate: '2026-07-12',
    assignees: ['user_citra'],
    subtasks: [
      { id: 'sub_10', title: 'Copywriting artikel web', completed: false },
      { id: 'sub_11', title: 'Desain flyer instagram feed', completed: false },
    ],
    createdAt: '2026-07-04',
  }
];

export const MOCK_TEAMS: TeamGroup[] = [
  {
    id: 'team_prod',
    name: 'Divisi Produksi',
    code: 'PROD-DEPT',
    type: 'division',
    description: 'Grup pusat untuk seluruh tim riset dan manufaktur.',
    membersCount: 8,
    ownerId: 'user_andi',
    isApprovalRequired: true,
    inviteLink: 'https://tms.app/join/prod-group-39a',
    approvalRequests: [
      { id: 'req_1', userId: 'user_budi', timestamp: '2026-07-04T09:10:00-07:00' }
    ]
  },
  {
    id: 'team_apollo',
    name: 'Project Apollo v2',
    code: 'PROJ-APOLLO',
    type: 'project',
    description: 'Fokus integrasi sistem video conference P2P.',
    membersCount: 4,
    ownerId: 'user_me',
    isApprovalRequired: false,
    inviteLink: 'https://tms.app/join/apollo-proj-51f',
    approvalRequests: []
  },
  {
    id: 'team_creative',
    name: 'Creative Studio',
    code: 'CREATIVE-STUDIO',
    type: 'branch',
    description: 'Tim multimedia, ilustrasi, UI/UX, dan video editor.',
    membersCount: 3,
    ownerId: 'user_diana',
    isApprovalRequired: true,
    inviteLink: 'https://tms.app/join/creative-dept-78b',
    approvalRequests: []
  }
];
