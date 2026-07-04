/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Task, User, TaskStatus } from '../types';
import {
  Plus, Calendar, CheckSquare, UserPlus, FileText, CheckCircle,
  Clock, AlertTriangle, ArrowRight, Trash2, Edit, ChevronDown, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TaskModuleProps {
  tasks: Task[];
  users: User[];
  onAddTask: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskModule({ tasks, users, onAddTask, onUpdateTask, onDeleteTask }: TaskModuleProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<Task['priority']>('medium');
  const [newDueDate, setNewDueDate] = useState('');
  const [newAssignees, setNewAssignees] = useState<string[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newSubtasks, setNewSubtasks] = useState<{ title: string; completed: boolean }[]>([]);

  const columns: { id: TaskStatus; label: string; color: string; bg: string; text: string }[] = [
    { id: 'todo', label: 'To Do', color: 'bg-slate-200 border-slate-300', bg: 'bg-slate-100', text: 'text-slate-800' },
    { id: 'in_progress', label: 'Sedang Berjalan', color: 'bg-indigo-500 border-indigo-600', bg: 'bg-indigo-50/50', text: 'text-indigo-800' },
    { id: 'review', label: 'Review', color: 'bg-amber-500 border-amber-600', bg: 'bg-amber-50/50', text: 'text-amber-800' },
    { id: 'done', label: 'Selesai', color: 'bg-emerald-500 border-emerald-600', bg: 'bg-emerald-50/50', text: 'text-emerald-800' },
  ];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const task: Task = {
      id: `task_${Date.now()}`,
      title: newTitle,
      description: newDesc,
      status: 'todo',
      priority: newPriority,
      dueDate: newDueDate || undefined,
      assignees: newAssignees,
      subtasks: newSubtasks.map((st, i) => ({ id: `st_${Date.now()}_${i}`, title: st.title, completed: st.completed })),
      createdAt: new Date().toISOString().split('T')[0],
    };

    onAddTask(task);
    resetForm();
  };

  const resetForm = () => {
    setNewTitle('');
    setNewDesc('');
    setNewPriority('medium');
    setNewDueDate('');
    setNewAssignees([]);
    setNewSubtaskTitle('');
    setNewSubtasks([]);
    setShowAddModal(false);
  };

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setNewSubtasks([...newSubtasks, { title: newSubtaskTitle.trim(), completed: false }]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (index: number) => {
    setNewSubtasks(newSubtasks.filter((_, i) => i !== index));
  };

  const toggleSubtask = (task: Task, subtaskId: string) => {
    const updatedSubtasks = task.subtasks.map(st =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    onUpdateTask({ ...task, subtasks: updatedSubtasks });
  };

  const handleMoveTask = (task: Task, direction: 'forward' | 'backward') => {
    const statusOrder: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
    const currentIndex = statusOrder.indexOf(task.status);
    let nextIndex = currentIndex;

    if (direction === 'forward' && currentIndex < statusOrder.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (direction === 'backward' && currentIndex > 0) {
      nextIndex = currentIndex - 1;
    }

    if (nextIndex !== currentIndex) {
      onUpdateTask({ ...task, status: statusOrder[nextIndex] });
    }
  };

  const toggleAssignee = (userId: string) => {
    if (newAssignees.includes(userId)) {
      setNewAssignees(newAssignees.filter(id => id !== userId));
    } else {
      setNewAssignees([...newAssignees, userId]);
    }
  };

  const getPriorityBadge = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return <span className="px-2 py-0.5 rounded-full bg-red-950/25 border border-red-500/25 text-red-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Tinggi</span>;
      case 'medium':
        return <span className="px-2 py-0.5 rounded-full bg-indigo-950/25 border border-indigo-500/25 text-indigo-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><Clock className="w-3 h-3" /> Sedang</span>;
      case 'low':
        return <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Rendah</span>;
    }
  };

  return (
    <div id="task-module-container" className="flex-1 flex flex-col h-full bg-[#0F0F12] text-gray-200 overflow-hidden">
      {/* Header Panel */}
      <div className="bg-[#121216]/50 backdrop-blur border-b border-white/5 px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 flex-shrink-0">
        <div>
          <h2 className="font-display font-bold text-xl text-gray-100 tracking-tight flex items-center gap-2">
            Papan Tugas (Kanban)
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Pantau milstone, status, dan pembagian tanggung jawab divisi secara visual.
          </p>
        </div>

        <button
          id="btn-add-task"
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs tracking-wide px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95"
        >
          <Plus className="w-4 h-4" /> Tambah Tugas Baru
        </button>
      </div>

      {/* Grid columns */}
      <div className="flex-1 overflow-x-auto p-6 flex gap-6 scrollbar-none items-start">
        {columns.map((col) => {
          const colTasks = tasks.filter(t => t.status === col.id);

          return (
            <div
              key={col.id}
              className="flex-shrink-0 w-80 bg-[#121216] border border-white/5 rounded-2xl p-4 flex flex-col max-h-full overflow-hidden"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${col.id === 'todo' ? 'bg-gray-500' : col.id === 'in_progress' ? 'bg-indigo-500' : col.id === 'review' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                  <h3 className="font-display font-bold text-sm text-gray-200">{col.label}</h3>
                  <span className="px-2 py-0.5 bg-white/5 border border-white/5 text-[10px] font-bold text-gray-400 rounded-full">
                    {colTasks.length}
                  </span>
                </div>
              </div>

              {/* Task Cards Container */}
              <div className="flex-1 space-y-3.5 overflow-y-auto scrollbar-none pb-4">
                <AnimatePresence>
                  {colTasks.length === 0 ? (
                    <div className="border border-dashed border-white/10 rounded-xl p-6 text-center text-gray-500">
                      <p className="text-xs">Belum ada tugas</p>
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const completedCount = task.subtasks.filter(st => st.completed).length;
                      const totalSubtasks = task.subtasks.length;
                      const percent = totalSubtasks > 0 ? Math.round((completedCount / totalSubtasks) * 100) : 0;

                      return (
                        <motion.div
                          layoutId={task.id}
                          key={task.id}
                          className="bg-[#0F0F12] border border-white/5 rounded-xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col group relative"
                        >
                          {/* Quick controls on top */}
                          <div className="flex items-center justify-between mb-2">
                            {getPriorityBadge(task.priority)}
                            <button
                              id={`btn-delete-task-${task.id}`}
                              onClick={() => onDeleteTask(task.id)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 rounded transition-opacity"
                              title="Hapus Tugas"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <h4 className="font-semibold text-gray-200 text-xs md:text-sm mb-1 leading-snug">
                            {task.title}
                          </h4>
                          <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed mb-3">
                            {task.description}
                          </p>

                          {/* Subtasks checklist preview */}
                          {totalSubtasks > 0 && (
                            <div className="bg-white/5 border border-white/5 rounded-lg p-2.5 mb-3.5">
                              <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1.5 font-semibold">
                                <span className="flex items-center gap-1"><CheckSquare className="w-3 h-3" /> Subtask Checklist</span>
                                <span>{completedCount}/{totalSubtasks} ({percent}%)</span>
                              </div>
                              <div className="w-full bg-white/5 rounded-full h-1 mb-2">
                                <div className="bg-indigo-500 h-1 rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
                              </div>
                              <div className="space-y-1 max-h-24 overflow-y-auto scrollbar-none">
                                {task.subtasks.map((st) => (
                                  <label
                                    key={st.id}
                                    className="flex items-center gap-2 cursor-pointer text-[10px] text-gray-300"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={st.completed}
                                      onChange={() => toggleSubtask(task, st.id)}
                                      className="w-3 h-3 rounded text-indigo-500 bg-[#0F0F12] border border-white/10 focus:ring-0"
                                    />
                                    <span className={st.completed ? 'line-through text-gray-500' : ''}>
                                      {st.title}
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Card Footer */}
                          <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-auto">
                            <div className="flex items-center gap-1.5 text-[10px] text-gray-450">
                              <Calendar className="w-3 h-3" />
                              <span>{task.dueDate ? `Jatuh tempo: ${task.dueDate}` : 'Tanpa deadline'}</span>
                            </div>

                            {/* Assignee Avatar Pile */}
                            <div className="flex -space-x-1.5 overflow-hidden">
                              {task.assignees.map((id) => {
                                const u = users.find(x => x.id === id);
                                return u ? (
                                  <img
                                    key={id}
                                    src={u.avatar}
                                    alt={u.name}
                                    className="inline-block h-5.5 w-5.5 rounded-full ring-2 ring-[#0F0F12] object-cover"
                                    title={`${u.name} (${u.role})`}
                                  />
                                ) : null;
                              })}
                            </div>
                          </div>

                          {/* Quick movement shift tags */}
                          <div className="flex justify-between items-center mt-3 border-t border-white/5 pt-2 opacity-50 hover:opacity-100 transition-opacity">
                            {col.id !== 'todo' ? (
                              <button
                                id={`btn-move-back-${task.id}`}
                                onClick={() => handleMoveTask(task, 'backward')}
                                className="text-[10px] text-gray-450 hover:text-indigo-400 flex items-center gap-0.5 font-medium"
                              >
                                ◀ Geser Kiri
                              </button>
                            ) : <div />}
                            
                            {col.id !== 'done' ? (
                              <button
                                id={`btn-move-forward-${task.id}`}
                                onClick={() => handleMoveTask(task, 'forward')}
                                className="text-[10px] text-gray-450 hover:text-indigo-400 flex items-center gap-0.5 font-medium ml-auto"
                              >
                                Geser Kanan ▶
                              </button>
                            ) : <div />}
                          </div>

                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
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
              className="bg-[#121216] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl p-6 z-10 relative text-gray-200"
            >
              <h3 className="font-display font-bold text-base md:text-lg text-gray-100 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-400" /> Tambah Tugas Baru
              </h3>

              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Judul Tugas</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Contoh: Optimasi layout video call"
                    className="w-full text-xs md:text-sm px-3.5 py-2 bg-white/5 border border-white/10 text-gray-100 placeholder:text-gray-500 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1">Deskripsi Ringkas</label>
                  <textarea
                    rows={2}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Jelaskan deliverable dan batasan tugas..."
                    className="w-full text-xs px-3.5 py-2 bg-white/5 border border-white/10 text-gray-100 placeholder:text-gray-500 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Prioritas</label>
                    <select
                      value={newPriority}
                      onChange={(e) => setNewPriority(e.target.value as Task['priority'])}
                      className="w-full text-xs px-3.5 py-2 bg-[#121216] border border-white/10 text-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="low">Rendah</option>
                      <option value="medium">Sedang</option>
                      <option value="high">Tinggi</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1">Jatuh Tempo</label>
                    <input
                      type="date"
                      value={newDueDate}
                      onChange={(e) => setNewDueDate(e.target.value)}
                      className="w-full text-xs px-3.5 py-2 bg-white/5 border border-white/10 text-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Subtasks build tools */}
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Tambah Subtask Checklist</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSubtaskTitle}
                      onChange={(e) => setNewSubtaskTitle(e.target.value)}
                      placeholder="Masukkan langkah pencapaian..."
                      className="flex-1 text-xs px-3.5 py-1.5 bg-[#121216] border border-white/10 text-gray-100 placeholder:text-gray-500 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubtask}
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium transition-colors"
                    >
                      Tambah
                    </button>
                  </div>
                  {newSubtasks.length > 0 && (
                    <div className="mt-2 space-y-1.5 max-h-24 overflow-y-auto scrollbar-none pt-1 border-t border-white/5">
                      {newSubtasks.map((st, i) => (
                        <div key={i} className="flex justify-between items-center text-xs text-gray-300">
                          <span>• {st.title}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubtask(i)}
                            className="text-red-400 hover:text-red-500 text-[10px]"
                          >
                            Hapus
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assignee Pile Pickers */}
                <div>
                  <label className="block text-xs font-semibold text-gray-400 mb-1.5">Penanggung Jawab (Assignee)</label>
                  <div className="flex flex-wrap gap-2">
                    {users.map((u) => {
                      const selected = newAssignees.includes(u.id);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => toggleAssignee(u.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                            selected
                              ? 'bg-indigo-650 border-indigo-500 text-white'
                              : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'
                          }`}
                        >
                          <img src={u.avatar} alt={u.name} className="w-4.5 h-4.5 rounded-full object-cover" />
                          <span>{u.name}</span>
                        </button>
                      );
                    })}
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
                    Simpan Tugas
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
