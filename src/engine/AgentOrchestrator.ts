import { Agent, Task, OrchestratorMetrics, SystemLog } from '../types';
import { TaskRegistry } from './TaskRegistry';
import { IndexedDBStorage } from '../db/indexedDB';

export class AgentOrchestrator {
  private agents: Agent[] = [];
  private tasks: Task[] = [];
  private logs: SystemLog[] = [];
  private metrics: OrchestratorMetrics;
  
  private isRunning: boolean = false;
  private intervalId: any = null;
  private saveIntervalId: any = null;
  private concurrencyLimit: number = 32; // Number of concurrent active workers
  private activeExecutionsCount: number = 0;
  private completedInCurrentWindow: number = 0;
  private lastWindowTime: number = Date.now();
  private duplicateFingerprints = new Set<string>();
  
  private onStateChange?: () => void;

  constructor(onStateChange?: () => void) {
    this.onStateChange = onStateChange;
    this.metrics = {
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
    };
  }

  public async initialize(): Promise<void> {
    try {
      const savedAgents = await IndexedDBStorage.loadAgents();
      const savedTasks = await IndexedDBStorage.loadTasks();
      const savedLogs = await IndexedDBStorage.loadLogs();
      const savedMetrics = await IndexedDBStorage.loadMetrics();

      if (savedAgents.length > 0) {
        this.agents = savedAgents;
      } else {
        this.agents = this.generateAgents(50);
      }

      if (savedTasks.length > 0) {
        this.tasks = savedTasks;
        // Populate duplicateFingerprints
        this.tasks.forEach(t => {
          if (t.status === 'completed') {
            this.duplicateFingerprints.add(t.fingerprint);
          }
        });
      } else {
        this.tasks = TaskRegistry.generateInitialTasks(200);
      }

      if (savedLogs.length > 0) {
        this.logs = savedLogs;
      } else {
        this.addLog('info', 'NexusCore Orchestrator initialized successfully with ' + this.agents.length + ' agents.');
      }

      if (savedMetrics) {
        this.metrics = { ...savedMetrics, backgroundRuntimeStatus: 'active' };
      }

      this.updateMetrics();
      this.notifyStateChange();
    } catch (e) {
      console.error('Initialization error:', e);
      this.agents = this.generateAgents(50);
      this.tasks = TaskRegistry.generateInitialTasks(200);
      this.notifyStateChange();
    }
  }

  public generateAgents(count: number): Agent[] {
    const agents: Agent[] = [];
    for (let i = 1; i <= count; i++) {
      const id = `AGENT-${String(i).padStart(3, '0')}`;
      agents.push({
        id,
        name: `Node Worker ${i}`,
        status: 'idle',
        currentTaskId: null,
        currentTaskTitle: null,
        completedTasksCount: 0,
        failedTasksCount: 0,
        executionSpeed: 0,
        lastActivity: Date.now(),
        errorCount: 0,
        assignedFingerprint: null,
        workerIndex: i % this.concurrencyLimit
      });
    }
    return agents;
  }

  public async setAgentCount(targetCount: number): Promise<void> {
    if (targetCount === this.agents.length) return;

    if (targetCount > this.agents.length) {
      const currentLen = this.agents.length;
      for (let i = currentLen + 1; i <= targetCount; i++) {
        const id = `AGENT-${String(i).padStart(3, '0')}`;
        this.agents.push({
          id,
          name: `Node Worker ${i}`,
          status: 'idle',
          currentTaskId: null,
          currentTaskTitle: null,
          completedTasksCount: 0,
          failedTasksCount: 0,
          executionSpeed: 0,
          lastActivity: Date.now(),
          errorCount: 0,
          assignedFingerprint: null,
          workerIndex: i % this.concurrencyLimit
        });
      }
      this.addLog('info', `Scaled up agents to ${targetCount}`);
    } else {
      this.agents = this.agents.slice(0, targetCount);
      this.addLog('info', `Scaled down agents to ${targetCount}`);
    }

    this.updateMetrics();
    this.notifyStateChange();
    await IndexedDBStorage.saveAgents(this.agents);
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.metrics.backgroundRuntimeStatus = 'active';
    this.addLog('success', 'Orchestration execution started.');

    // Main execution ticker (runs every 150ms for responsive multi-agent scheduling)
    this.intervalId = setInterval(() => {
      this.tick();
    }, 150);

    // Persistence autosave every 5 seconds
    this.saveIntervalId = setInterval(() => {
      this.persistState();
    }, 5000);

    this.notifyStateChange();
  }

  public pause(): void {
    this.isRunning = false;
    this.metrics.backgroundRuntimeStatus = 'paused';
    if (this.intervalId) clearInterval(this.intervalId);
    if (this.saveIntervalId) clearInterval(this.saveIntervalId);
    this.addLog('warn', 'Orchestration paused by user.');

    // Set active agents to idle/waiting
    this.agents.forEach(agent => {
      if (agent.status === 'running') {
        agent.status = 'idle';
        agent.currentTaskId = null;
        agent.currentTaskTitle = null;
      }
    });

    this.updateMetrics();
    this.notifyStateChange();
    this.persistState();
  }

  public resume(): void {
    this.start();
  }

  public stop(): void {
    this.pause();
    this.agents.forEach(agent => {
      agent.status = 'idle';
      agent.currentTaskId = null;
      agent.currentTaskTitle = null;
      agent.assignedFingerprint = null;
    });
    this.addLog('warn', 'Orchestration stopped and agents reset.');
    this.updateMetrics();
    this.notifyStateChange();
    this.persistState();
  }

  public async resetExperiment(): Promise<void> {
    this.stop();
    await IndexedDBStorage.clearAll();
    this.duplicateFingerprints.clear();
    this.agents = this.generateAgents(this.metrics.totalAgents || 50);
    this.tasks = TaskRegistry.generateInitialTasks(200);
    this.logs = [];
    this.addLog('info', 'Experiment state completely reset.');
    this.updateMetrics();
    this.notifyStateChange();
  }

  private addLog(level: SystemLog['level'], message: string, agentId?: string, taskId?: string): void {
    const log: SystemLog = {
      id: 'log_' + Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      level,
      message,
      agentId,
      taskId
    };
    this.logs.unshift(log);
    if (this.logs.length > 300) {
      this.logs = this.logs.slice(0, 300);
    }
  }

  private tick(): void {
    if (!this.isRunning) return;

    const now = Date.now();

    // 1. Check for expired leases (failure recovery)
    this.tasks.forEach(task => {
      if (task.status === 'in_progress' && task.leaseExpiresAt && task.leaseExpiresAt < now) {
        // Lease expired! Agent crashed or timed out.
        const faultyAgentId = task.assignedAgentId;
        task.status = 'pending';
        task.assignedAgentId = null;
        task.leaseExpiresAt = null;
        task.retryCount++;

        if (faultyAgentId) {
          const agent = this.agents.find(a => a.id === faultyAgentId);
          if (agent) {
            agent.status = 'failed';
            agent.errorCount++;
            agent.currentTaskId = null;
            agent.currentTaskTitle = null;
            agent.assignedFingerprint = null;
            this.metrics.failedAgents++;
            this.addLog('error', `Agent ${agent.id} timed out / crashed on task ${task.id}. Reassigning task.`, agent.id, task.id);
          }
        }
      }
    });

    // 2. Assign pending tasks to idle/recovering agents
    const pendingTasks = this.tasks.filter(t => t.status === 'pending');
    const availableAgents = this.agents.filter(a => a.status === 'idle' || a.status === 'recovering' || a.status === 'failed');

    let assignedCount = 0;
    while (pendingTasks.length > 0 && availableAgents.length > 0 && assignedCount < 15) {
      const task = pendingTasks.shift();
      const agent = availableAgents.shift();

      if (!task || !agent) break;

      // DUPLICATE PREVENTION CHECK:
      // Before assigning, verify if fingerprint already exists in completed tasks
      if (this.duplicateFingerprints.has(task.fingerprint)) {
        task.status = 'duplicate_rejected';
        task.result = { error: 'Duplicate task fingerprint rejected by central registry' };
        this.metrics.duplicatesPrevented++;
        this.addLog('duplicate', `Duplicate task ${task.id} (fingerprint: ${task.fingerprint.substring(0, 10)}...) rejected.`, agent.id, task.id);
        continue;
      }

      // Claim task atomically with lease (15 seconds expiry)
      task.status = 'in_progress';
      task.assignedAgentId = agent.id;
      task.leaseExpiresAt = now + 15000;
      task.startTime = now;

      const wasFailed = agent.status === 'failed';
      agent.status = 'running';
      agent.currentTaskId = task.id;
      agent.currentTaskTitle = task.title;
      agent.assignedFingerprint = task.fingerprint;
      agent.lastActivity = now;
      if (wasFailed) agent.status = 'recovering';

      assignedCount++;

      // Simulate asynchronous execution worker simulation
      this.executeTaskAsync(agent, task);
    }

    // 3. Update metrics rates (tasks per second / minute)
    if (now - this.lastWindowTime >= 1000) {
      const elapsedSec = (now - this.lastWindowTime) / 1000;
      this.metrics.tasksPerSecond = Number((this.completedInCurrentWindow / elapsedSec).toFixed(1));
      this.metrics.tasksPerMinute = Math.round(this.metrics.tasksPerSecond * 60);
      this.completedInCurrentWindow = 0;
      this.lastWindowTime = now;

      // Slightly fluctuate simulated memory & CPU
      this.metrics.memoryUsageMb = Number((52 + Math.sin(now / 10000) * 12 + (this.metrics.activeAgents * 0.15)).toFixed(1));
      this.metrics.cpuUtilizationPercent = Number((12 + Math.cos(now / 8000) * 8 + (this.metrics.activeAgents * 0.25)).toFixed(1));
    }

    this.updateMetrics();
    this.notifyStateChange();
  }

  private async executeTaskAsync(agent: Agent, task: Task): Promise<void> {
    // Determine realistic execution time based on task type (between 200ms and 1500ms)
    const baseDuration = 300 + Math.random() * 900;

    setTimeout(() => {
      if (!this.isRunning) return;

      // Check if task is still assigned to this agent and in progress
      if (task.status !== 'in_progress' || task.assignedAgentId !== agent.id) {
        return;
      }

      const now = Date.now();
      const duration = now - (task.startTime || now);

      // Check duplicate prevention again before finalizing
      if (this.duplicateFingerprints.has(task.fingerprint)) {
        task.status = 'duplicate_rejected';
        this.metrics.duplicatesPrevented++;
        agent.status = 'idle';
        agent.currentTaskId = null;
        agent.currentTaskTitle = null;
        agent.assignedFingerprint = null;
        return;
      }

      this.duplicateFingerprints.add(task.fingerprint);

      task.status = 'completed';
      task.completionTime = now;
      task.durationMs = duration;
      task.result = {
        processedBy: agent.id,
        outputHash: 'out_' + Math.random().toString(36).substring(2, 10),
        status: 'success',
        metricsChecked: true,
        validated: true
      };

      // Update agent stats
      agent.status = 'idle';
      agent.currentTaskId = null;
      agent.currentTaskTitle = null;
      agent.assignedFingerprint = null;
      agent.completedTasksCount++;
      agent.lastActivity = now;

      // Calculate rolling execution speed
      agent.executionSpeed = Math.round((agent.completedTasksCount / Math.max(1, (now - (task.startTime || now)) / 60000)) * 10);

      this.completedInCurrentWindow++;
      this.metrics.completedTasks++;
      this.metrics.totalExecutionTimeMs += duration;
      this.metrics.averageExecutionTimeMs = Math.round(
        this.metrics.totalExecutionTimeMs / Math.max(1, this.metrics.completedTasks)
      );

      // If pending queue gets low (< 20 tasks), auto-generate more tasks for continuous autonomous operation
      if (this.tasks.filter(t => t.status === 'pending').length < 20) {
        const newBatch = TaskRegistry.generateInitialTasks(50);
        this.tasks.push(...newBatch);
      }

    }, baseDuration);
  }

  private updateMetrics(): void {
    let active = 0;
    let idle = 0;
    let waiting = 0;
    let failed = 0;
    let recovering = 0;

    this.agents.forEach(a => {
      if (a.status === 'running') active++;
      else if (a.status === 'idle') idle++;
      else if (a.status === 'waiting') waiting++;
      else if (a.status === 'failed') failed++;
      else if (a.status === 'recovering') recovering++;
    });

    this.metrics.totalAgents = this.agents.length;
    this.metrics.activeAgents = active;
    this.metrics.idleAgents = idle;
    this.metrics.waitingAgents = waiting;
    this.metrics.failedAgents = failed;
    this.metrics.recoveringAgents = recovering;
    this.metrics.activeWorkerCount = Math.min(this.concurrencyLimit, active);
    this.metrics.queueSize = this.tasks.filter(t => t.status === 'pending').length;
    this.metrics.inProgressSize = this.tasks.filter(t => t.status === 'in_progress').length;
  }

  private async persistState(): Promise<void> {
    await IndexedDBStorage.saveAgents(this.agents);
    await IndexedDBStorage.saveTasks(this.tasks);
    await IndexedDBStorage.saveLogs(this.logs);
    await IndexedDBStorage.saveMetrics(this.metrics);
  }

  private notifyStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }

  public getAgents(): Agent[] {
    return this.agents;
  }

  public getTasks(): Task[] {
    return this.tasks;
  }

  public getLogs(): SystemLog[] {
    return this.logs;
  }

  public getMetrics(): OrchestratorMetrics {
    return this.metrics;
  }

  public isOrchestratorRunning(): boolean {
    return this.isRunning;
  }

  public injectCustomTask(type: Task['type'], payload: Record<string, any>, title?: string): Task {
    const fingerprint = TaskRegistry.createFingerprint(type, payload);
    const newTask: Task = {
      id: `TASK-${String(this.tasks.length + 1).padStart(3, '0')}`,
      title: title || `${type.replace('_', ' ').toUpperCase()} Custom`,
      type,
      payload,
      fingerprint,
      status: 'pending',
      assignedAgentId: null,
      leaseExpiresAt: null,
      startTime: null,
      completionTime: null,
      durationMs: null,
      result: null,
      error: null,
      retryCount: 0
    };
    this.tasks.unshift(newTask);
    this.addLog('info', `Injected custom task ${newTask.id} (${newTask.title})`);
    this.updateMetrics();
    this.notifyStateChange();
    return newTask;
  }

  public forceRestartAgent(agentId: string): void {
    const agent = this.agents.find(a => a.id === agentId);
    if (!agent) return;

    agent.status = 'idle';
    agent.currentTaskId = null;
    agent.currentTaskTitle = null;
    agent.assignedFingerprint = null;
    agent.errorCount = 0;
    this.addLog('success', `Agent ${agentId} manually rebooted and returned to idle state.`, agentId);
    this.updateMetrics();
    this.notifyStateChange();
  }

  public simulateAgentCrash(agentId: string): void {
    const agent = this.agents.find(a => a.id === agentId);
    if (!agent) return;

    agent.status = 'failed';
    agent.errorCount++;
    if (agent.currentTaskId) {
      const task = this.tasks.find(t => t.id === agent.currentTaskId);
      if (task) {
        task.status = 'pending';
        task.assignedAgentId = null;
        task.leaseExpiresAt = null;
      }
    }
    agent.currentTaskId = null;
    agent.currentTaskTitle = null;
    agent.assignedFingerprint = null;
    this.addLog('error', `Simulated crash induced on agent ${agentId}. Task released and lease revoked.`, agentId);
    this.updateMetrics();
    this.notifyStateChange();
  }
}
