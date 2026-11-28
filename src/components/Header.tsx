import React from 'react';
import { ActiveTab, OrchestratorMetrics } from '../types';
import { 
  Cpu, 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Download, 
  Layers, 
  Activity, 
  Terminal, 
  ListTree,
  FlaskConical,
  ShieldCheck
} from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReset: () => void;
  onExport: () => void;
  metrics: OrchestratorMetrics;
  onScaleChange: (count: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isRunning,
  onStart,
  onPause,
  onStop,
  onReset,
  onExport,
  metrics,
  onScaleChange
}) => {
  const scaleOptions = [50, 100, 250, 500, 1000];

  return (
    <header className="bg-zinc-950 border-b border-zinc-800 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center shadow-[0_0_15px_rgba(204,255,0,0.15)]">
              <Cpu className="w-6 h-6 text-[#ccff00]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-wider text-white">NEXUSCORE</span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/30 rounded">
                  AUTONOMOUS v2.5
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono">Multi-Agent Orchestration & Duplicate Prevention</p>
            </div>
          </div>

          {/* Execution Controls & Scale Selector */}
          <div className="flex items-center space-x-3">
            {/* Scale Selector */}
            <div className="hidden md:flex items-center space-x-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
              <span className="text-xs text-zinc-400 px-2 font-mono">SCALE:</span>
              {scaleOptions.map(count => (
                <button
                  key={count}
                  onClick={() => onScaleChange(count)}
                  className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                    metrics.totalAgents === count
                      ? 'bg-[#ccff00] text-black font-bold shadow-[0_0_10px_rgba(204,255,0,0.3)]'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>

            {/* Play/Pause/Stop Controls */}
            <div className="flex items-center space-x-1.5 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
              {!isRunning ? (
                <button
                  onClick={onStart}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-[#ccff00] hover:bg-[#b3e600] text-black text-xs font-bold rounded transition-all shadow-[0_0_15px_rgba(204,255,0,0.2)]"
                >
                  <Play className="w-3.5 h-3.5 fill-black" />
                  <span>START ALL</span>
                </button>
              ) : (
                <button
                  onClick={onPause}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold rounded transition-all"
                >
                  <Pause className="w-3.5 h-3.5 fill-black" />
                  <span>PAUSE</span>
                </button>
              )}

              <button
                onClick={onStop}
                className="flex items-center space-x-1 px-2.5 py-1.5 bg-zinc-800 hover:bg-red-950/50 hover:border-red-800 text-zinc-300 hover:text-red-400 text-xs font-semibold rounded border border-zinc-700 transition-colors"
                title="Stop All"
              >
                <Square className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={onReset}
                className="flex items-center space-x-1 px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded border border-zinc-700 transition-colors"
                title="Reset Experiment"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={onExport}
                className="flex items-center space-x-1 px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded border border-zinc-700 transition-colors"
                title="Export Results"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 border-t border-zinc-800 overflow-x-auto py-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'overview'
                ? 'bg-zinc-800 text-[#ccff00] border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Overview Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('agents')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'agents'
                ? 'bg-zinc-800 text-[#ccff00] border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Agent Monitor ({metrics.totalAgents})</span>
          </button>

          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'tasks'
                ? 'bg-zinc-800 text-[#ccff00] border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <ListTree className="w-4 h-4" />
            <span>Task Registry ({metrics.queueSize + metrics.inProgressSize + metrics.completedTasks})</span>
          </button>

          <button
            onClick={() => setActiveTab('simulation')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'simulation'
                ? 'bg-zinc-800 text-[#ccff00] border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>Simulation Lab</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'logs'
                ? 'bg-zinc-800 text-[#ccff00] border border-zinc-700 shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Live Audit Logs</span>
          </button>
        </div>
      </div>
    </header>
  );
};
