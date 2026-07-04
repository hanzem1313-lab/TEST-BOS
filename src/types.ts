/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  department?: string;
  onlineStatus: 'online' | 'offline' | 'away';
  lastSeen?: string;
  isTyping?: boolean;
}

export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'document' | 'location';

export interface ReactionMap {
  [emoji: string]: string[]; // emoji -> list of userIds
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  type: MessageType;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  voiceDuration?: number; // in seconds
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  starredBy?: string[]; // list of userIds
  reactions?: ReactionMap;
  parentMessageId?: string; // for threads
  isForwarded?: boolean;
  scheduledTime?: string; // for scheduled messages
  isDeletedForEveryone?: boolean;
}

export type ChatType = 'private' | 'group' | 'department' | 'project' | 'broadcast' | 'announcement';

export interface Chat {
  id: string;
  name: string;
  type: ChatType;
  avatar?: string;
  description?: string;
  members: string[]; // list of userIds
  pinnedMessages?: string[]; // list of messageIds
  isPinned?: boolean;
  unreadCount: number;
  draftText?: string;
  departmentCode?: string;
  projectCode?: string;
}

export type CallStatus = 'ringing' | 'connecting' | 'connected' | 'hold' | 'ended';

export interface CallSession {
  id: string;
  type: 'voice' | 'video';
  direction: 'incoming' | 'outgoing';
  status: CallStatus;
  peerId: string; // The user we are calling or called by
  timestamp: string;
  duration: number; // in seconds
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isBackgroundBlurred: boolean;
  isRecorded: boolean;
  recordingUrl?: string;
  raisedHand?: boolean;
}

export interface CallHistory {
  id: string;
  type: 'voice' | 'video';
  direction: 'incoming' | 'outgoing' | 'missed';
  peerId: string;
  timestamp: string;
  duration: number; // in seconds
  recordedUrl?: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  assignees: string[]; // userIds
  attachments?: { name: string; size: string; type: string; url: string }[];
  subtasks: SubTask[];
  createdAt: string;
}

export interface TeamGroup {
  id: string;
  name: string;
  code: string;
  type: 'division' | 'project' | 'branch' | 'company';
  description: string;
  membersCount: number;
  ownerId: string;
  isApprovalRequired: boolean;
  inviteLink: string;
  approvalRequests: {
    userId: string;
    timestamp: string;
    id: string;
  }[];
}
