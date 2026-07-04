/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TeamGroup, User } from '../types';
import {
  Users, Plus, Link, QrCode, Clipboard, CheckCircle2, UserCheck,
  AlertCircle, Shield, Briefcase, ChevronRight, X, Building
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TeamModuleProps {
  teams: TeamGroup[];
  users: User[];
  currentUser: User;
  onAddTeam: (team: TeamGroup) => void;
  onUpdateTeam: (team: TeamGroup) => void;
}

export default function TeamModule({ teams, users, currentUser, onAddTeam, onUpdateTeam }: TeamModuleProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState<TeamGroup | null>(null);
  
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<TeamGroup['type']>('division');
  const [newApproval, setNewApproval] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const code = `${newName.toUpperCase().replace(/\s+/g, '-')}-${Math.floor(Math.random() * 1000)}`;
    const team: TeamGroup = {
      id: `team_${Date.now()}`,
      name: newName,
      code,
      type: newType,
      description: newDesc,
      membersCount: 1, // creator
      ownerId: currentUser.id,
      isApprovalRequired: newApproval,
      inviteLink: `https://tms.app/join/${code.toLowerCase()}`,
      approvalRequests: [],
    };

    onAddTeam(team);
    resetForm();
  };

  const resetForm = () => {
    setNewName('');
    setNewDesc('');
    setNewType('division');
    setNewApproval(false);
    setShowAddModal(false);
  };

  const handleCopyLink = (teamId: string, inviteLink: string) => {
    navigator.clipboard.writeText(inviteLink);
    setCopiedId(teamId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleApproveJoin = (team: TeamGroup, requestId: string, userId: string) => {
    // Approve user: remove request, increase memberCount
    const updatedRequests = team.approvalRequests.filter(r => r.id !== requestId);
    const updatedTeam: TeamGroup = {
      ...team,
      membersCount: team.membersCount + 1,
      approvalRequests: updatedRequests,
    };
    onUpdateTeam(updatedTeam);
  };

  const handleDeclineJoin = (team: TeamGroup, requestId: string) => {
    const updatedRequests = team.approvalRequests.filter(r => r.id !== requestId);
    const updatedTeam: TeamGroup = {
      ...team,
      approvalRequests: updatedRequests,
    };
    onUpdateTeam(updatedTeam);
  };

  const getTypeBadge = (type: TeamGroup['type']) => {
    switch (type) {
      case 'company':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-950/20 border border-indigo-500/20 text-indigo-400 text-[10px] font-bold uppercase tracking-wider"><Building className="w-3 h-3" /> Perusahaan</span>;
      case 'division':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-950/20 border border-teal-500/20 text-teal-400 text-[10px] font-bold uppercase tracking-wider"><Briefcase className="w-3 h-3" /> Divisi</span>;
      case 'project':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/20 border border-amber-500/20 text-amber-400 text-[10px] font-bold uppercase tracking-wider">🚀 Proyek</span>;
      case 'branch':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300 text-[10px] font-bold uppercase tracking-wider">📍 Cabang</span>;
    }
  };

  return (
    <div id="team-module-container" className="flex-1 flex flex-col h-full bg-[#0F0F12] text-gray-200 overflow-hidden">
      {/* Header Panel */}
      <div className="bg-[#121216]/50 backdrop-blur border-b border-white/5 px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 flex-shrink-0">
        <div>
          <h2 className="font-display font-bold text-xl text-gray-100 tracking-tight flex items-center gap-2">
            Struktur Organisasi & Tim
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Bangun grup berdasarkan divisi, proyek, cabang, ataupun perusahaan. Atur moderator, persetujuan gabung, dan tautan QR.
          </p>
        </div>

        <button
          id="btn-add-team"
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs tracking-wide px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95"
        >
          <Plus className="w-4 h-4" /> Buat Grup Tim Baru
        </button>
      </div>

      {/* Main Content Scroll Grid */}
      <div className="flex-1 p-6 overflow-y-auto space-y-8 scrollbar-none">
        
        {/* Pending approvals alerts queue if owner */}
        {teams.some(t => t.ownerId === currentUser.id && t.approvalRequests.length > 0) && (
          <div className="bg-amber-950/20 border border-amber-500/20 rounded-2xl p-4 shadow-sm animate-pulse-slow">
            <h3 className="font-display font-bold text-xs md:text-sm text-amber-400 flex items-center gap-2 mb-3">
              <UserCheck className="w-4.5 h-4.5" /> Antrean Persetujuan Bergabung (Join Approval)
            </h3>
            
            <div className="space-y-3">
              {teams.map((team) => {
                if (team.ownerId !== currentUser.id || team.approvalRequests.length === 0) return null;
 
                return team.approvalRequests.map((req) => {
                  const requester = users.find(u => u.id === req.userId);
                  if (!requester) return null;
 
                  return (
                    <div
                      key={req.id}
                      className="bg-white/5 border border-white/5 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img src={requester.avatar} alt={requester.name} className="w-9 h-9 rounded-full object-cover" />
                        <div>
                          <p className="text-xs font-bold text-gray-200">{requester.name}</p>
                          <p className="text-[10px] text-gray-400 leading-none mt-0.5">
                            Meminta bergabung dengan <strong className="text-indigo-450 font-semibold">{team.name}</strong> • {requester.role}
                          </p>
                        </div>
                      </div>
 
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          id={`btn-decline-${req.id}`}
                          onClick={() => handleDeclineJoin(team, req.id)}
                          className="px-3 py-1.5 border border-white/10 hover:bg-white/10 text-gray-300 text-[10px] font-semibold rounded-lg transition-colors"
                        >
                          Tolak
                        </button>
                        <button
                          id={`btn-approve-${req.id}`}
                          onClick={() => handleApproveJoin(team, req.id, req.userId)}
                          className="px-3 py-1.5 bg-emerald-650/45 border border-emerald-550/20 hover:bg-emerald-650/30 text-emerald-400 text-[10px] font-semibold rounded-lg transition-colors flex items-center gap-1"
                        >
                          Setujui
                        </button>
                      </div>
                    </div>
                  );
                });
              })}
            </div>
          </div>
        )}

        {/* Groups Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map((team) => {
            const isOwner = team.ownerId === currentUser.id;
            const manager = users.find(u => u.id === team.ownerId);

            return (
              <div
                key={team.id}
                className="bg-[#121216] border border-white/5 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                <div className="flex justify-between items-start gap-4 mb-3">
                  <div>
                    {getTypeBadge(team.type)}
                    <h3 className="font-display font-bold text-sm md:text-base text-gray-100 mt-2 tracking-tight leading-snug">
                      {team.name}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-indigo-400 bg-indigo-950/20 border border-indigo-500/20 px-2.5 py-1 rounded-md">
                    {team.code}
                  </span>
                </div>

                <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed mb-4 flex-1">
                  {team.description}
                </p>

                <div className="bg-white/5 border border-white/5 rounded-xl p-3.5 space-y-3 mb-5 text-[11px]">
                  <div className="flex justify-between items-center text-gray-400">
                    <span className="font-semibold">Jumlah Anggota:</span>
                    <span className="font-mono font-bold text-gray-200 bg-white/5 px-2 py-0.5 rounded">
                      {team.membersCount} Anggota
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-gray-400">
                    <span className="font-semibold">Manager / Owner:</span>
                    <span className="font-semibold text-gray-200 flex items-center gap-1">
                      <Shield className="w-3 h-3 text-indigo-400" /> {isOwner ? 'Anda' : manager?.name}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-gray-400">
                    <span className="font-semibold">Pemberlakuan Izin:</span>
                    <span className={`font-semibold ${team.isApprovalRequired ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {team.isApprovalRequired ? 'Wajib Approval' : 'Gabung Bebas'}
                    </span>
                  </div>
                </div>

                {/* Invite buttons panel */}
                <div className="grid grid-cols-2 gap-2 mt-auto">
                  <button
                    id={`btn-copy-link-${team.id}`}
                    onClick={() => handleCopyLink(team.id, team.inviteLink)}
                    className={`px-3 py-2 border rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 ${
                      copiedId === team.id
                        ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-400'
                        : 'border-white/10 hover:bg-white/5 text-gray-300'
                    }`}
                  >
                    {copiedId === team.id ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-450" /> Copied
                      </>
                    ) : (
                      <>
                        <Link className="w-4 h-4" /> Copy Link
                      </>
                    )}
                  </button>

                  <button
                    id={`btn-qr-${team.id}`}
                    onClick={() => setShowQRModal(team)}
                    className="px-3 py-2 border border-white/10 hover:bg-white/5 text-gray-300 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <QrCode className="w-4 h-4" /> QR Join
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Creation Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#121216] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl p-6 z-10 relative text-gray-200"
            >
              <h3 className="font-display font-bold text-base md:text-lg text-gray-100 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-400" /> Buat Grup Tim Baru
              </h3>

              <form onSubmit={handleCreateTeam} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Nama Grup Tim</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Contoh: Tim Riset IoT"
                    className="w-full text-xs md:text-sm px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-100 placeholder:text-gray-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Deskripsi & Ruang Lingkup</label>
                  <textarea
                    rows={3}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Tuliskan visi, departemen, atau proyek yang dinaungi..."
                    className="w-full text-xs px-3.5 py-2 bg-white/5 border border-white/10 text-gray-100 placeholder:text-gray-500 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Klasifikasi Tingkat Grup</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as TeamGroup['type'])}
                      className="w-full text-xs px-3.5 py-2 bg-[#121216] border border-white/10 text-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="division">Divisi Kerja (Sub-Tenant)</option>
                      <option value="project">Kelompok Kerja Proyek (Project Team)</option>
                      <option value="branch">Cabang Perusahaan (Branch Group)</option>
                      <option value="company">Tingkat Perusahaan Utama (Multi-Tenant)</option>
                    </select>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/5 rounded-xl p-3.5 flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="chk-approval"
                    checked={newApproval}
                    onChange={(e) => setNewApproval(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-0 mt-0.5 cursor-pointer"
                  />
                  <div>
                    <label htmlFor="chk-approval" className="block text-xs font-bold text-gray-300 cursor-pointer">
                      Wajibkan Izin Admin (Approval Required)
                    </label>
                    <p className="text-[10px] text-gray-400 leading-normal mt-0.5">
                      Jika dicentang, anggota baru yang menscan QR atau mengklik tautan invite wajib menunggu persetujuan Anda sebagai owner.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 border border-white/10 hover:bg-white/10 text-gray-300 rounded-xl text-xs font-semibold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/10"
                  >
                    Simpan Grup Tim
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Code Scan View Modal */}
      <AnimatePresence>
        {showQRModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowQRModal(null)}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121216] border border-white/10 rounded-3xl w-full max-w-sm shadow-2xl p-6 z-10 relative text-center text-gray-200"
            >
              <button
                id="btn-close-qr"
                onClick={() => setShowQRModal(null)}
                className="absolute top-4 right-4 p-1.5 text-gray-450 hover:text-gray-200 rounded-full hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-12 h-12 bg-indigo-950/20 border border-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <QrCode className="w-6 h-6" />
              </div>

              <h3 className="font-display font-bold text-base text-gray-100 mb-1">
                Scan QR Code untuk Gabung
              </h3>
              <p className="text-[11px] text-gray-400 mb-6 px-4">
                Pindai kode QR ini dari aplikasi mobile TMS rekan kerja Anda untuk masuk ke grup <strong className="text-gray-100 font-semibold">{showQRModal.name}</strong> secara instan.
              </p>

              {/* High fidelity simulated SVG QR Code */}
              <div className="bg-[#0F0F12] border border-white/5 rounded-2xl p-6 w-52 h-52 mx-auto mb-6 flex items-center justify-center shadow-inner relative">
                <svg className="w-full h-full text-gray-250" viewBox="0 0 100 100" fill="currentColor">
                  {/* QR Corners */}
                  <rect x="5" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="11" y="11" width="13" height="13" />
                  
                  <rect x="70" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="76" y="11" width="13" height="13" />

                  <rect x="5" y="70" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="6" />
                  <rect x="11" y="76" width="13" height="13" />

                  {/* Random pixels */}
                  <rect x="38" y="10" width="6" height="6" />
                  <rect x="50" y="18" width="6" height="6" />
                  <rect x="58" y="5" width="6" height="12" />
                  <rect x="38" y="28" width="12" height="6" />
                  <rect x="15" y="40" width="6" height="6" />
                  <rect x="25" y="48" width="12" height="6" />
                  <rect x="5" y="55" width="18" height="6" />
                  <rect x="42" y="42" width="16" height="16" />
                  <rect x="75" y="42" width="6" height="12" />
                  <rect x="85" y="52" width="10" height="6" />
                  <rect x="68" y="65" width="12" height="6" />
                  <rect x="42" y="70" width="6" height="12" />
                  <rect x="52" y="80" width="18" height="6" />
                  <rect x="78" y="78" width="12" height="12" />
                  <rect x="38" y="90" width="6" height="5" />
                </svg>

                {/* Micro branding overlay in the center */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#121216] border border-white/10 rounded-lg p-1.5 shadow-md flex items-center justify-center">
                  <span className="font-display font-bold text-[10px] text-indigo-400">TMS</span>
                </div>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-xl px-4 py-2 text-xs font-mono text-gray-300 break-all select-all">
                {showQRModal.inviteLink}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
