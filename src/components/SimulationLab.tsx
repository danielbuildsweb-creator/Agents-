import React, { useState } from 'react';
import { TaskType } from '../types';
import { FlaskConical, Zap, AlertTriangle, ShieldCheck, PlusCircle, RefreshCw } from 'lucide-react';

interface SimulationLabProps {
  onInjectTask: (type: TaskType, payload: Record<string, any>, title?: string) => void;
  onInjectBatch: (count: number) => void;
  onReset: () => void;
}

export const SimulationLab: React.FC<SimulationLabProps> = ({
  onInjectTask,
  onInjectBatch,
  onReset
}) => {
  const [taskType, setTaskType] = useState<TaskType>('data_transformation');
  const [taskTitle, setTaskTitle] = useState('');
  const [payloadText, setPayloadText] = useState('{\n  "priority": "high",\n  "dataset": "stream_alpha",\n  "checksum": "0xf9a2"\n}');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedPayload = JSON.parse(payloadText);
      onInjectTask(taskType, parsedPayload, taskTitle.trim() || undefined);
      setTaskTitle('');
    } catch (err) {
      alert('Invalid JSON payload format.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-lg">
        <div className="flex items-center space-x-3 mb-6 pb-4 border-b border-zinc-800">
          <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-[#ccff00]">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Simulation & Stress Testing Laboratory</h3>
            <p className="text-xs text-zinc-400 font-mono">Inject custom workloads, test duplicate prevention, and simulate system stress.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Custom Task Injection Form */}
          <form onSubmit={handleCustomSubmit} className="space-y-4 bg-zinc-950/60 p-5 rounded-xl border border-zinc-800">
            <h4 className="font-bold text-white text-sm flex items-center">
              <PlusCircle className="w-4 h-4 mr-2 text-[#ccff00]" /> Inject Custom Task
            </h4>

            <div>
              <label className="block text-xs font-mono text-zinc-400 mb-1">Task Type</label>
              <select
                value={taskType}
                onChange={(e) => setTaskType(e.target.value as TaskType)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#ccff00]"
              >
                <option value="data_transformation">Data Transformation</option>
                <option value="code_lint_analysis">Code Lint Analysis</option>
                <option value="crypto_proof">Crypto Proof</option>
                <option value="vector_clustering">Vector Clustering</option>
                <option value="schema_validation">Schema Validation</option>
                <option value="web_extraction">Web Extraction</option>
                <option value="ai_reasoning">AI Reasoning Simulation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-400 mb-1">Task Title (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Deep Neural Weight Validation"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-zinc-600 focus:outline-none focus:border-[#ccff00]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-zinc-400 mb-1">Payload JSON</label>
              <textarea
                rows={4}
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs font-mono text-white focus:outline-none focus:border-[#ccff00]"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#ccff00] hover:bg-[#b3e600] text-black font-bold text-xs rounded-lg transition-colors shadow-[0_0_15px_rgba(204,255,0,0.2)]"
            >
              Dispatch Task to Registry
            </button>
          </form>

          {/* Preset Workloads & Stress Testing */}
          <div className="space-y-4 bg-zinc-950/60 p-5 rounded-xl border border-zinc-800 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-white text-sm flex items-center mb-4">
                <Zap className="w-4 h-4 mr-2 text-amber-400" /> Preset Stress Test Workloads
              </h4>

              <div className="space-y-3 font-mono text-xs">
                <button
                  onClick={() => onInjectBatch(50)}
                  className="w-full text-left p-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-white group-hover:text-[#ccff00]">Inject Batch of 50 Tasks</div>
                    <div className="text-[11px] text-zinc-400">Rapidly queues 50 independent tasks across worker pool</div>
                  </div>
                  <span className="text-[#ccff00] font-bold">+50</span>
                </button>

                <button
                  onClick={() => onInjectBatch(250)}
                  className="w-full text-left p-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-white group-hover:text-[#ccff00]">Inject Heavy Batch (250 Tasks)</div>
                    <div className="text-[11px] text-zinc-400">Stresses scheduler and duplicate prevention with 250 payloads</div>
                  </div>
                  <span className="text-amber-400 font-bold">+250</span>
                </button>

                <button
                  onClick={() => {
                    // Inject a duplicate task intentionally to test duplicate prevention
                    onInjectTask('data_transformation', { testDuplicate: true }, 'Duplicate Test Payload');
                    onInjectTask('data_transformation', { testDuplicate: true }, 'Duplicate Test Payload');
                  }}
                  className="w-full text-left p-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-white group-hover:text-blue-400">Test Duplicate Prevention</div>
                    <p className="text-[11px] text-zinc-400">Dispatches two identical task payloads to verify instant rejection</p>
                  </div>
                  <span className="text-blue-400 font-bold">Audit</span>
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800">
              <button
                onClick={onReset}
                className="w-full py-2.5 bg-zinc-900 hover:bg-red-950/40 text-zinc-300 hover:text-red-400 font-semibold text-xs rounded-lg border border-zinc-800 hover:border-red-900/50 transition-colors flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Entire Experiment</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
