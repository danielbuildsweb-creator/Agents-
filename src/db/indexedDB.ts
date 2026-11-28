import { Agent, Task, SystemLog, OrchestratorMetrics } from '../types';

const DB_NAME = 'NexusCoreOrchestratorDB';
const DB_VERSION = 1;

export class IndexedDBStorage {
  private static db: IDBDatabase | null = null;

  static async init(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        console.error('IndexedDB open error:', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('agents')) {
          db.createObjectStore('agents', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('fingerprint', 'fingerprint', { unique: false });
          taskStore.createIndex('status', 'status', { unique: false });
        }
        if (!db.objectStoreNames.contains('logs')) {
          db.createObjectStore('logs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('state')) {
          db.createObjectStore('state', { keyPath: 'key' });
        }
      };
    });
  }

  static async saveAgents(agents: Agent[]): Promise<void> {
    try {
      const db = await this.init();
      const tx = db.transaction('agents', 'readwrite');
      const store = tx.objectStore('agents');
      agents.forEach(agent => store.put(agent));
      return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.error('Error saving agents to IndexedDB:', e);
    }
  }

  static async loadAgents(): Promise<Agent[]> {
    try {
      const db = await this.init();
      const tx = db.transaction('agents', 'readonly');
      const store = tx.objectStore('agents');
      const request = store.getAll();
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error('Error loading agents from IndexedDB:', e);
      return [];
    }
  }

  static async saveTasks(tasks: Task[]): Promise<void> {
    try {
      const db = await this.init();
      const tx = db.transaction('tasks', 'readwrite');
      const store = tx.objectStore('tasks');
      // Limit to last 5000 tasks to avoid unbounded growth
      const tasksToSave = tasks.slice(-5000);
      tasksToSave.forEach(task => store.put(task));
      return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.error('Error saving tasks to IndexedDB:', e);
    }
  }

  static async loadTasks(): Promise<Task[]> {
    try {
      const db = await this.init();
      const tx = db.transaction('tasks', 'readonly');
      const store = tx.objectStore('tasks');
      const request = store.getAll();
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error('Error loading tasks from IndexedDB:', e);
      return [];
    }
  }

  static async saveLogs(logs: SystemLog[]): Promise<void> {
    try {
      const db = await this.init();
      const tx = db.transaction('logs', 'readwrite');
      const store = tx.objectStore('logs');
      const logsToSave = logs.slice(-500); // keep last 500 logs
      logsToSave.forEach(log => store.put(log));
      return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.error('Error saving logs:', e);
    }
  }

  static async loadLogs(): Promise<SystemLog[]> {
    try {
      const db = await this.init();
      const tx = db.transaction('logs', 'readonly');
      const store = tx.objectStore('logs');
      const request = store.getAll();
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => reject(request.error);
      });
    } catch (e) {
      console.error('Error loading logs:', e);
      return [];
    }
  }

  static async saveMetrics(metrics: OrchestratorMetrics): Promise<void> {
    try {
      const db = await this.init();
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      store.put({ key: 'metrics', data: metrics });
    } catch (e) {
      console.error('Error saving metrics:', e);
    }
  }

  static async loadMetrics(): Promise<OrchestratorMetrics | null> {
    try {
      const db = await this.init();
      const tx = db.transaction('state', 'readonly');
      const store = tx.objectStore('state');
      const request = store.get('metrics');
      return new Promise((resolve) => {
        request.onsuccess = () => resolve(request.result?.data || null);
        request.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  }

  static async clearAll(): Promise<void> {
    try {
      const db = await this.init();
      const stores = ['agents', 'tasks', 'logs', 'state'];
      const tx = db.transaction(stores, 'readwrite');
      stores.forEach(s => tx.objectStore(s).clear());
      return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.error('Error clearing database:', e);
    }
  }
}
