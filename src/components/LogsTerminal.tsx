import React, { useState } from 'react';
import { SystemLog } from '../types';
import { Terminal, Search, ShieldCheck, AlertCircle, Info, CheckCircle2 } from 'lucide-react';

interface LogsTerminalProps {
  logs: SystemLog[];
}

export const LogsTerminal: React.FC<LogsTerminalProps> = ({ logs }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<SystemLog['level'] | 'all'>('all');

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (log.agentId && log.agentId.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (log.taskId && log.taskId.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLevel = levelFilter === 'all' || log.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pb-4 border-b border-zinc-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-[#ccff00]">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Live System & Audit Logs</h3>
              <p className="text-xs text-zinc-400 font-mono">Real-time event stream of agent orchestration, task leasing, and duplicate rejection.</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
            {(['all', 'success', 'error', 'warn', 'duplicate', 'info'] as const).map(level => (
              <button
                key={level}
                onClick={() => setLevelFilter(level)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-colors whitespace-nowrap ${
                  levelFilter === level
                    ? 'bg-[#ccff00] text-black font-bold'
                    : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search log messages, agent IDs, or task IDs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-[#ccff00]"
          />
        </div>

        {/* Logs Stream Container */}
        <div className="bg-zinc-950 rounded-xl border border-zinc-800 p-4 font-mono text-xs space-y-2 max-h-[550px] overflow-y-auto custom-scrollbar">
          {filteredLogs.map(log => {
            const badgeColor = 
              log.level === 'success' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' :
              log.level === 'error' ? 'text-red-400 bg-red-500/10 border-red-500/30' :
              log.level === 'duplicate' ? 'text-blue-400 bg-blue-500/10 border-blue-500/30' :
              log.level === 'warn' ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' :
              'text-zinc-300 bg-zinc-900 border-zinc-800';

            return (
              <div key={log.id} className="p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-start space-x-3 overflow-hidden">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase whitespace-nowrap border ${badgeColor}`}>
                    {log.level}
                  </span>
                  <span className="text-zinc-500 whitespace-nowrap text-[11px]">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="text-zinc-200 break-words">{log.message}</span>
                </div>

                <div className="flex items-center space-x-2 text-[10px] self-end sm:self-auto">
                  {log.agentId && (
                    <span className="px-2 py-0.5 bg-zinc-950 text-[#ccff00] rounded border border-zinc-800">
                      {log.agentId}
                    </span>
                  )}
                  {log.taskId && (
                    <span className="px-2 py-0.5 bg-zinc-950 text-amber-400 rounded border border-zinc-800">
                      {log.taskId}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {filteredLogs.length === 0 && (
            <div className="text-center py-20 text-zinc-500">
              No logs found matching current filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
