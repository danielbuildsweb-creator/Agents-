import React, { useState } from 'react';
import { Task, TaskStatus } from '../types';
import { Search, Filter, CheckCircle2, Clock, AlertCircle, ShieldAlert, ListTree } from 'lucide-react';

interface TaskMonitorProps {
  tasks: Task[];
}

export const TaskMonitor: React.FC<TaskMonitorProps> = ({ tasks }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          task.fingerprint.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (task.assignedAgentId && task.assignedAgentId.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center"><CheckCircle2 className="w-3 h-3 mr-1" /> COMPLETED</span>;
      case 'in_progress':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/30 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-[#ccff00] animate-pulse mr-1.5"></span>IN PROGRESS</span>;
      case 'pending':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center"><Clock className="w-3 h-3 mr-1" /> PENDING</span>;
      case 'duplicate_rejected':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center"><ShieldAlert className="w-3 h-3 mr-1" /> DUPLICATE REJECTED</span>;
      case 'failed':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/10 text-red-400 border border-red-500/30 flex items-center"><AlertCircle className="w-3 h-3 mr-1" /> FAILED</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search task ID, title, or fingerprint..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ccff00]"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-zinc-400 mr-1" />
          {(['all', 'pending', 'in_progress', 'completed', 'duplicate_rejected', 'failed'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#ccff00] text-black font-bold'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-zinc-950 border-b border-zinc-800 text-zinc-400 uppercase text-[11px]">
                <th className="p-4">Task ID / Title</th>
                <th className="p-4">Type</th>
                <th className="p-4">Fingerprint Hash</th>
                <th className="p-4">Status</th>
                <th className="p-4">Assigned Agent</th>
                <th className="p-4">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800 text-zinc-300">
              {filteredTasks.slice(0, 100).map(task => (
                <tr key={task.id} className="hover:bg-zinc-800/50 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-white">{task.id}</div>
                    <div className="text-zinc-400 text-[11px] truncate max-w-[200px]" title={task.title}>{task.title}</div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 bg-zinc-950 rounded border border-zinc-800 text-zinc-300 text-[10px]">
                      {task.type}
                    </span>
                  </td>
                  <td className="p-4 font-mono text-[11px] text-zinc-400">
                    <span title={task.fingerprint}>{task.fingerprint.substring(0, 16)}...</span>
                  </td>
                  <td className="p-4">
                    {getStatusBadge(task.status)}
                  </td>
                  <td className="p-4">
                    {task.assignedAgentId ? (
                      <span className="px-2 py-0.5 bg-zinc-950 text-[#ccff00] rounded border border-zinc-800 text-[11px]">
                        {task.assignedAgentId}
                      </span>
                    ) : (
                      <span className="text-zinc-500 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="p-4 text-zinc-400">
                    {task.durationMs ? `${task.durationMs}ms` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTasks.length === 0 && (
          <div className="text-center py-16 text-zinc-500 font-mono text-xs">
            No tasks found matching your filter criteria.
          </div>
        )}
      </div>
    </div>
  );
};
