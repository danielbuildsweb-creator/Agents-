export type AgentStatus = 'running' | 'idle' | 'waiting' | 'failed' | 'recovering';

export interface Agent {
  id: string; // AGENT-001
  name: string;
  status: AgentStatus;
  currentTaskId: string | null;
  currentTaskTitle: string | null;
  completedTasksCount: number;
  failedTasksCount: number;
  executionSpeed: number; // tasks per minute
  lastActivity: number; // timestamp
  errorCount: number;
  assignedFingerprint: string | null;
  workerIndex: number;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'duplicate_rejected';

export type TaskType = 
  | 'data_transformation'
  | 'code_lint_analysis'
  | 'crypto_proof'
  | 'vector_clustering'
  | 'schema_validation'
  | 'web_extraction'
  | 'ai_reasoning';

export interface Task {
  id: string; // TASK-001
  title: string;
  type: TaskType;
  payload: Record<string, any>;
  fingerprint: string; // unique hash for duplicate prevention
  status: TaskStatus;
  assignedAgentId: string | null;
  leaseExpiresAt: number | null;
  startTime: number | null;
  completionTime: number | null;
  durationMs: number | null;
  result: any | null;
  error: string | null;
  retryCount: number;
}

export interface OrchestratorMetrics {
  totalAgents: number;
  activeAgents: number;
  idleAgents: number;
  waitingAgents: number;
  failedAgents: number;
  recoveringAgents: number;
  completedTasks: number;
  failedTasks: number;
  duplicatesPrevented: number;
  tasksPerSecond: number;
  tasksPerMinute: number;
  averageExecutionTimeMs: number;
  totalExecutionTimeMs: number;
  activeWorkerCount: number;
  queueSize: number;
  inProgressSize: number;
  memoryUsageMb: number;
  cpuUtilizationPercent: number;
  backgroundRuntimeStatus: 'active' | 'paused' | 'disconnected' | 'syncing';
}

export interface SystemLog {
  id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'success' | 'duplicate';
  message: string;
  agentId?: string;
  taskId?: string;
}

export type ActiveTab = 'overview' | 'agents' | 'tasks' | 'simulation' | 'logs';
