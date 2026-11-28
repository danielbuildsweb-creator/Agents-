import { Task, TaskType } from '../types';

export class TaskRegistry {
  private static generateHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; // Convert to 32bit integer
    }
    return 'fp_' + Math.abs(hash).toString(16) + '_' + str.length;
  }

  public static createFingerprint(type: TaskType, payload: Record<string, any>): string {
    const raw = `${type}:${JSON.stringify(payload, Object.keys(payload).sort())}`;
    return this.generateHash(raw);
  }

  public static generateInitialTasks(count: number = 100): Task[] {
    const types: TaskType[] = [
      'data_transformation',
      'code_lint_analysis',
      'crypto_proof',
      'vector_clustering',
      'schema_validation',
      'web_extraction',
      'ai_reasoning'
    ];

    const tasks: Task[] = [];
    for (let i = 1; i <= count; i++) {
      const type = types[(i - 1) % types.length];
      const payload = {
        batchId: Math.floor(i / 10) + 1,
        targetIndex: i,
        timestamp: Date.now() - (i * 1000),
        parameters: { depth: (i % 5) + 1, strict: i % 2 === 0, threshold: 0.85 }
      };
      const fingerprint = this.createFingerprint(type, payload);
      
      tasks.push({
        id: `TASK-${String(i).padStart(3, '0')}`,
        title: `${type.replace('_', ' ').toUpperCase()} #${i}`,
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
      });
    }
    return tasks;
  }
}
