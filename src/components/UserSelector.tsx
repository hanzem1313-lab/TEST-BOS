/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { Users, Shuffle, ChevronDown, Check } from 'lucide-react';

interface UserSelectorProps {
  users: User[];
  currentUser: User;
  onSelectUser: (user: User) => void;
}

export default function UserSelector({ users, currentUser, onSelectUser }: UserSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div id="user-selector-root" className="relative">
      <button
        id="btn-user-selector-toggle"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-100 rounded-xl text-xs font-semibold tracking-wide shadow-xl transition-all"
        title="Ganti Persona Pengguna"
      >
        <div className="relative">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-5 h-5 rounded-full object-cover border border-white/10"
          />
          <span className="absolute bottom-0 right-0 w-1.5 h-1.5 bg-emerald-500 rounded-full border border-[#121216]" />
        </div>
        <span className="max-w-[100px] truncate">{currentUser.name} ({currentUser.role})</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 bottom-full mb-2 w-64 bg-[#121216] border border-white/10 rounded-2xl shadow-2xl p-2 z-50 animate-fade-in text-gray-100">
            <div className="px-3 py-2 border-b border-white/5">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Simulasi Multi-User (Persona)
              </p>
              <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                Ganti akun untuk mensimulasikan percakapan, panggilan, dan pembagian tugas secara real-time.
              </p>
            </div>

            <div className="py-1 max-h-60 overflow-y-auto scrollbar-none">
              {users.map((user) => {
                const isSelected = user.id === currentUser.id;
                return (
                  <button
                    key={user.id}
                    id={`btn-select-user-${user.id}`}
                    onClick={() => {
                      onSelectUser(user);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
                      isSelected
                        ? 'bg-indigo-600/20 text-indigo-400 font-medium'
                        : 'hover:bg-white/5 text-gray-350'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative flex-shrink-0">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-7 h-7 rounded-full object-cover border border-white/5"
                        />
                        <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-slate-950 ${
                          user.onlineStatus === 'online' ? 'bg-emerald-500' :
                          user.onlineStatus === 'away' ? 'bg-amber-500' : 'bg-slate-500'
                        }`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate text-gray-200">{user.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{user.role}</p>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-indigo-400 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
