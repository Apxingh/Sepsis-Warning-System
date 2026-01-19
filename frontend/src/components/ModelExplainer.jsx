import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FaRobot } from 'react-icons/fa';
import GlassCard from './GlassCard';

const ModelExplainer = () => {
    const [selectedVersion, setSelectedVersion] = React.useState('3.0.42');

    const modelVersions = {
        '3.0.42': { acc: '94.2%', auroc: '0.894', cal: '0.076', training: '50k+ Patients', date: '2025-10-14' },
        '2.9.11': { acc: '91.8%', auroc: '0.862', cal: '0.092', training: '12k Patients', date: '2025-06-02' },
        '2.4.05': { acc: '88.5%', auroc: '0.821', cal: '0.115', training: '5k Patients', date: '2025-01-20' }
    };

    const currentStats = modelVersions[selectedVersion];

    // Mock SHAP values (converted for Recharts)
    const shapData = [
        { feature: 'Lactate', importance: 0.35, color: '#f59e0b' },
        { feature: 'MAP', importance: 0.28, color: '#f43f5e' },
        { feature: 'Age', importance: 0.15, color: '#06b6d4' },
        { feature: 'HR', importance: 0.12, color: '#8b5cf6' },
        { feature: 'Resp', importance: 0.08, color: '#9ca3af' },
        { feature: 'Temp', importance: 0.05, color: '#9ca3af' },
        { feature: 'WBC', importance: 0.04, color: '#9ca3af' },
        { feature: 'Creatinine', importance: 0.02, color: '#9ca3af' }
    ];

    return (
        <div className="grid grid-cols-12 gap-6 animate-fade-in">
            <div className="col-span-12 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Model Explainer</h1>
                    <p className="text-gray-400">Understanding how the CausalLSTM makes decisions.</p>
                </div>
                <div className="flex gap-2">
                    {Object.keys(modelVersions).map(v => (
                        <button
                            key={v}
                            onClick={() => setSelectedVersion(v)}
                            className={`px-3 py-1 rounded-md text-xs font-mono transition-all border ${selectedVersion === v ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/10 text-gray-500 hover:border-white/20'}`}
                        >
                            v{v}
                        </button>
                    ))}
                </div>
            </div>

            <div className="col-span-8">
                <GlassCard title="Global Feature Importance (SHAP)">
                    <div className="h-96">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                layout="vertical"
                                data={shapData}
                                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={false} />
                                <XAxis type="number" stroke="#888" />
                                <YAxis dataKey="feature" type="category" stroke="#ccc" width={80} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }}
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                />
                                <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                                    {shapData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>
            </div>

            <div className="col-span-4">
                <GlassCard title="Model Architecture">
                    <div className="text-sm text-gray-300 space-y-4">
                        <p>
                            <strong className="text-cyan-400">Type:</strong> Causal-Informed LSTM
                        </p>
                        <p>
                            <strong className="text-cyan-400">Constraints:</strong> Directed Acyclic Graph (DAG) derived from PC-Algorithm.
                        </p>
                        <p>
                            <strong className="text-cyan-400">Last Trained:</strong> {currentStats.date}
                        </p>
                        <p>
                            <strong className="text-cyan-400">Training Data:</strong> {currentStats.training}
                        </p>

                        <div className="p-4 bg-black/40 rounded-lg border border-white/10 mt-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                <FaRobot size={60} />
                            </div>
                            <div className="relative z-10 space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Metric</span>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Score</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-white/5 pb-1">
                                    <span className="text-emerald-400 font-medium">Accuracy</span>
                                    <span className="text-lg font-mono font-black text-white">{currentStats.acc}</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-white/5 pb-1">
                                    <span className="text-cyan-400 font-medium">AUROC</span>
                                    <span className="text-lg font-mono font-black text-white">{currentStats.auroc}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-purple-400 font-medium">Calibration Error</span>
                                    <span className="text-lg font-mono font-black text-white">{currentStats.cal}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default ModelExplainer;
