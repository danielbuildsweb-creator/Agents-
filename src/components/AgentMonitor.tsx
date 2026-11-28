import React, { useState } from 'react';
import { Agent, AgentStatus } from '../types';
import { Search, Filter, RefreshCw, AlertTriangle, ShieldCheck, Cpu, Zap } from 'lucide-react';

interface AgentMonitorProps {
  agents: Agent[];
  onForceRestart: (agentId: string) => void;
  onSimulateCrash: (agentId: string) => void;
}

export const AgentMonitor: React.FC<AgentMonitorProps> = ({
  agents,
  onForceRestart,
  onSimulateCrash
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AgentStatus | 'all'>('all');

  const filteredAgents = agents.filter(agent => {
    const matchesSearch = agent.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (agent.currentTaskTitle && agent.currentTaskTitle.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || agent.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: AgentStatus) => {
    switch (status) {
      case 'running':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>RUNNING</span>;
      case 'idle':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">IDLE</span>;
      case 'waiting':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">WAITING</span>;
      case 'failed':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/10 text-red-400 border border-red-500/30 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-red-400 mr-1.5"></span>FAILED</span>;
      case 'recovering':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping mr-1.5"></span>RECOVERING</span>;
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
            placeholder="Search agent ID or current task..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ccff00]"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-zinc-400 mr-1" />
          {(['all', 'running', 'idle', 'waiting', 'failed', 'recovering'] as const).map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-colors whitespace-nowrap ${
                statusFilter === status
                  ? 'bg-[#ccff00] text-black font-bold'
                  : 'bg-zinc-950 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAgents.map(agent => (
          <div key={agent.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg flex flex-col justify-between hover:border-zinc-700 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-[#ccff00]" />
                  <span className="font-bold text-white text-sm font-mono">{agent.id}</span>
                </div>
                {getStatusBadge(agent.status)}
              </div>

              <div className="space-y-2 text-xs font-mono text-zinc-300 my-4 bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/80">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Current Task:</span>
                  <span className="text-white font-medium truncate max-w-[160px]" title={agent.currentTaskTitle || 'Idle'}>
                    {agent.currentTaskTitle || 'None (Idle)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Completed Tasks:</span>
                  <span className="text-emerald-400 font-bold">{agent.completedTasksCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Execution Speed:</span>
                  <span className="text-[#ccff00]">{agent.executionSpeed} tasks/min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Error Count:</span>
                  <span className={agent.errorCount > 0 ? 'text-red-400 font-bold' : 'text-zinc-400'}>
                    {agent.errorCount}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs">
              <span className="text-[10px] font-mono text-zinc-500">
                Last: {new Date(agent.lastActivity).toLocaleTimeString()}
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onForceRestart(agent.id)}
                  className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded text-[11px] font-mono transition-colors flex items-center"
                  title="Reboot Agent"
                >
                  <RefreshCw className="w-3 h-3 mr-1" /> Reboot
                </button>
                <button
                  onClick={() => onSimulateCrash(agent.id)}
                  className="px-2 py-1 bg-red-950/40 hover:bg-red-900/60 text-red-400 rounded text-[11px] font-mono transition-colors border border-red-900/40"
                  title="Simulate Crash"
                >
                  Crash
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAgents.length === 0 && (
        <div className="text-center py-16 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-500 font-mono text-xs">
          No agents found matching your filter criteria.
        </div>
      )}
    </div>
  );
};
