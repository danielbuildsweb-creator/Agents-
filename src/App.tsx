import React, { useEffect, useRef, useState } from 'react';
import { ActiveTab, Agent, Task, OrchestratorMetrics, SystemLog } from './types';
import { AgentOrchestrator } from './engine/AgentOrchestrator';
import { Header } from './components/Header';
import { DashboardOverview } from './components/DashboardOverview';
import { AgentMonitor } from './components/AgentMonitor';
import { TaskMonitor } from './components/TaskMonitor';
import { SimulationLab } from './components/SimulationLab';
import { LogsTerminal } from './components/LogsTerminal';
import { TaskRegistry } from './engine/TaskRegistry';

export default function App() {
  const orchestratorRef = useRef<AgentOrchestrator | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [metrics, setMetrics] = useState<OrchestratorMetrics>({
    totalAgents: 50,
    activeAgents: 0,
    idleAgents: 50,
    waitingAgents: 0,
    failedAgents: 0,
    recoveringAgents: 0,
    completedTasks: 0,
    failedTasks: 0,
    duplicatesPrevented: 0,
    tasksPerSecond: 0,
    tasksPerMinute: 0,
    averageExecutionTimeMs: 0,
    totalExecutionTimeMs: 0,
    activeWorkerCount: 0,
    queueSize: 0,
    inProgressSize: 0,
    memoryUsageMb: 48.5,
    cpuUtilizationPercent: 4.2,
    backgroundRuntimeStatus: 'active'
  });

  useEffect(() => {
    const orchestrator = new AgentOrchestrator(() => {
      // Callback on state update
      setAgents([...orchestrator.getAgents()]);
      setTasks([...orchestrator.getTasks()]);
      setLogs([...orchestrator.getLogs()]);
      setMetrics({ ...orchestrator.getMetrics() });
      setIsRunning(orchestrator.isOrchestratorRunning());
    });

    orchestratorRef.current = orchestrator;

    orchestrator.initialize().then(() => {
      setAgents([...orchestrator.getAgents()]);
      setTasks([...orchestrator.getTasks()]);
      setLogs([...orchestrator.getLogs()]);
      setMetrics({ ...orchestrator.getMetrics() });
    });
  }, []);

  const handleStart = () => {
    orchestratorRef.current?.start();
    setIsRunning(true);
  };

  const handlePause = () => {
    orchestratorRef.current?.pause();
    setIsRunning(false);
  };

  const handleResume = () => {
    orchestratorRef.current?.resume();
    setIsRunning(true);
  };

  const handleStop = () => {
    orchestratorRef.current?.stop();
    setIsRunning(false);
  };

  const handleReset = async () => {
    if (window.confirm('Are you sure you want to reset all experiment state and task history?')) {
      await orchestratorRef.current?.resetExperiment();
      setIsRunning(false);
    }
  };

  const handleExport = () => {
    const data = {
      metrics: orchestratorRef.current?.getMetrics(),
      agents: orchestratorRef.current?.getAgents(),
      tasks: orchestratorRef.current?.getTasks().slice(0, 500),
      logs: orchestratorRef.current?.getLogs().slice(0, 200),
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexuscore-orchestration-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleScaleChange = (count: number) => {
    orchestratorRef.current?.setAgentCount(count);
  };

  const handleInjectTask = (type: Task['type'], payload: Record<string, any>, title?: string) => {
    orchestratorRef.current?.injectCustomTask(type, payload, title);
  };

  const handleInjectBatch = (count: number) => {
    const newTasks = TaskRegistry.generateInitialTasks(count);
    const currentTasks = orchestratorRef.current?.getTasks() || [];
    currentTasks.push(...newTasks);
    // Force state update
    if (orchestratorRef.current) {
      // Trigger a state change notification
      orchestratorRef.current.injectCustomTask('data_transformation', { batchGenerated: count }, `Batch Injection (${count} tasks)`);
    }
  };

  const handleForceRestartAgent = (agentId: string) => {
    orchestratorRef.current?.forceRestartAgent(agentId);
  };

  const handleSimulateCrash = (agentId: string) => {
    orchestratorRef.current?.simulateAgentCrash(agentId);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col font-sans selection:bg-[#ccff00] selection:text-black">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isRunning={isRunning}
        onStart={handleStart}
        onPause={handlePause}
        onResume={handleResume}
        onStop={handleStop}
        onReset={handleReset}
        onExport={handleExport}
        metrics={metrics}
        onScaleChange={handleScaleChange}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <DashboardOverview
            metrics={metrics}
            logs={logs}
            isRunning={isRunning}
          />
        )}

        {activeTab === 'agents' && (
          <AgentMonitor
            agents={agents}
            onForceRestart={handleForceRestartAgent}
            onSimulateCrash={handleSimulateCrash}
          />
        )}

        {activeTab === 'tasks' && (
          <TaskMonitor tasks={tasks} />
        )}

        {activeTab === 'simulation' && (
          <SimulationLab
            onInjectTask={handleInjectTask}
            onInjectBatch={handleInjectBatch}
            onReset={handleReset}
          />
        )}

        {activeTab === 'logs' && (
          <LogsTerminal logs={logs} />
        )}
      </main>
    </div>
  );
}
