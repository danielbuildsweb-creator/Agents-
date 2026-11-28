import React from 'react';
import { OrchestratorMetrics, SystemLog } from '../types';
import { 
  Cpu, 
  CheckCircle2, 
  XCircle, 
  ShieldAlert, 
  Zap, 
  Activity, 
  Server, 
  Database,
  RefreshCw,
  Gauge,
  Clock
} from 'lucide-react';

interface DashboardOverviewProps {
  metrics: OrchestratorMetrics;
  logs: SystemLog[];
  isRunning: boolean;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  metrics,
  logs,
  isRunning
}) => {
  const totalProcessed = metrics.completedTasks + metrics.failedTasks;
  const progressPercent = totalProcessed > 0 
    ? Math.min(100, Math.round((metrics.completedTasks / (totalProcessed + metrics.queueSize)) * 100))
    : 0;

  return (
    <div className="space-y-6">
      {/* Top Banner / System Health Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total & Active Agents */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#ccff00]/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">Agent Pool Status</span>
            <Cpu className="w-5 h-5 text-[#ccff00]" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{metrics.activeAgents}</span>
            <span className="text-sm font-mono text-zinc-400">/ {metrics.totalAgents} active</span>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-mono text-zinc-400 pt-3 border-t border-zinc-800">
            <span>Idle: {metrics.idleAgents}</span>
            <span>Waiting: {metrics.waitingAgents}</span>
            <span className="text-emerald-400">Running: {metrics.activeAgents}</span>
          </div>
        </div>

        {/* Completed Tasks & Progress */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">Completed Tasks</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{metrics.completedTasks.toLocaleString()}</span>
            <span className="text-xs font-mono text-emerald-400">+{metrics.tasksPerMinute}/min</span>
          </div>
          <div className="mt-4 pt-3 border-t border-zinc-800">
            <div className="flex justify-between text-xs font-mono mb-1">
              <span className="text-zinc-400">Execution Progress</span>
              <span className="text-[#ccff00] font-bold">{progressPercent}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#ccff00] h-full transition-all duration-300 shadow-[0_0_10px_rgba(204,255,0,0.5)]"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Duplicate Prevention & Registry */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">Duplicates Prevented</span>
            <ShieldAlert className="w-5 h-5 text-blue-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{metrics.duplicatesPrevented}</span>
            <span className="text-xs font-mono text-blue-400">atomic hashes</span>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-mono text-zinc-400 pt-3 border-t border-zinc-800">
            <span>Registry: IndexedDB</span>
            <span className="text-blue-400 flex items-center"><Database className="w-3 h-3 mr-1" /> Active</span>
          </div>
        </div>

        {/* Performance Throughput */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">Throughput & Speed</span>
            <Zap className="w-5 h-5 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{metrics.tasksPerSecond}</span>
            <span className="text-xs font-mono text-zinc-400">tasks / sec</span>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-mono text-zinc-400 pt-3 border-t border-zinc-800">
            <span>Avg Latency: {metrics.averageExecutionTimeMs}ms</span>
            <span className="text-amber-400">Queue: {metrics.queueSize}</span>
          </div>
        </div>
      </div>

      {/* Secondary Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-lg p-3">
          <div className="text-[11px] font-mono text-zinc-400">Active Workers</div>
          <div className="text-lg font-bold text-white mt-1">{metrics.activeWorkerCount}</div>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-lg p-3">
          <div className="text-[11px] font-mono text-zinc-400">Failed Tasks</div>
          <div className="text-lg font-bold text-red-400 mt-1">{metrics.failedTasks}</div>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-lg p-3">
          <div className="text-[11px] font-mono text-zinc-400">Memory Usage</div>
          <div className="text-lg font-bold text-white mt-1">{metrics.memoryUsageMb} MB</div>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-lg p-3">
          <div className="text-[11px] font-mono text-zinc-400">CPU Utilization</div>
          <div className="text-lg font-bold text-[#ccff00] mt-1">{metrics.cpuUtilizationPercent}%</div>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-lg p-3">
          <div className="text-[11px] font-mono text-zinc-400">Background Worker</div>
          <div className="text-lg font-bold text-emerald-400 mt-1 uppercase text-xs tracking-wider pt-1">
            {metrics.backgroundRuntimeStatus}
          </div>
        </div>
        <div className="bg-zinc-900/80 border border-zinc-800/80 rounded-lg p-3">
          <div className="text-[11px] font-mono text-zinc-400">Execution State</div>
          <div className="text-lg font-bold text-white mt-1 uppercase text-xs tracking-wider pt-1">
            {isRunning ? 'RUNNING' : 'PAUSED'}
          </div>
        </div>
      </div>

      {/* Main Content Grid: Live Activity Feed & System Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Activity Feed */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-[#ccff00]" />
              <h3 className="font-bold text-white text-sm tracking-wide">Real-Time Activity Stream</h3>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'}`}></span>
              <span className="text-xs font-mono text-zinc-400">{isRunning ? 'Streaming events' : 'Paused'}</span>
            </div>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-2 custom-scrollbar font-mono text-xs">
            {logs.slice(0, 30).map((log) => {
              const colorClass = 
                log.level === 'success' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' :
                log.level === 'error' ? 'text-red-400 border-red-500/20 bg-red-500/5' :
                log.level === 'duplicate' ? 'text-blue-400 border-blue-500/20 bg-blue-500/5' :
                log.level === 'warn' ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' :
                'text-zinc-300 border-zinc-800 bg-zinc-950/40';

              return (
                <div key={log.id} className={`p-2.5 rounded-lg border ${colorClass} flex items-start justify-between space-x-3`}>
                  <div className="flex items-start space-x-2 overflow-hidden">
                    <span className="text-zinc-500 text-[10px] whitespace-nowrap pt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-zinc-200 break-words">{log.message}</span>
                  </div>
                  {log.agentId && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-zinc-800 text-[#ccff00] rounded whitespace-nowrap">
                      {log.agentId}
                    </span>
                  )}
                </div>
              );
            })}
            {logs.length === 0 && (
              <div className="text-center py-12 text-zinc-500 font-mono text-xs">
                No activity logged yet. Click START ALL to initiate multi-agent execution.
              </div>
            )}
          </div>
        </div>

        {/* Architecture & Duplicate Prevention Summary */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-4 pb-3 border-b border-zinc-800">
              <Server className="w-5 h-5 text-[#ccff00]" />
              <h3 className="font-bold text-white text-sm tracking-wide">Architecture Specs</h3>
            </div>

            <div className="space-y-4 text-xs font-mono text-zinc-300">
              <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/80">
                <div className="text-[#ccff00] font-bold mb-1">Duplicate Task Prevention</div>
                <p className="text-zinc-400 leading-relaxed text-[11px]">
                  Tasks are assigned unique cryptographic fingerprints. The central registry rejects any duplicate claims instantly.
                </p>
              </div>

              <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/80">
                <div className="text-emerald-400 font-bold mb-1">Worker Pool & Leases</div>
                <p className="text-zinc-400 leading-relaxed text-[11px]">
                  Asynchronous worker threads process tasks concurrently with 15s heartbeats. Unresponsive agents trigger automatic lease expiration & reassignment.
                </p>
              </div>

              <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800/80">
                <div className="text-blue-400 font-bold mb-1">IndexedDB Persistence</div>
                <p className="text-zinc-400 leading-relaxed text-[11px]">
                  All state checkpoints, task queues, and agent histories are persisted locally in IndexedDB to survive tab reloads and disconnects.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span>Runtime: Web Workers</span>
            <span className="text-emerald-400 font-bold">Operational</span>
          </div>
        </div>
      </div>
    </div>
  );
};
