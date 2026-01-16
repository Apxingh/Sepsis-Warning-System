import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import GlassCard from './GlassCard';

const ModelExplainer = () => {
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
            <div className="col-span-12">
                <h1 className="text-3xl font-bold text-white mb-2">Model Explainer</h1>
                <p className="text-gray-400">Understanding how the CausalLSTM makes decisions.</p>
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
                            <strong className="text-cyan-400">Training Data:</strong> MIMIC-IV + PhysioNet Challenge 2019 (50k+ Patients).
                        </p>
                        <div className="p-4 bg-black/20 rounded-lg border border-white/5 mt-4">
                            <div className="font-mono text-xs text-emerald-400">
                                Accuracy: 94.2%<br />
                                AUROC: 0.89<br />
                                Calibration Error: 0.08
                            </div>
                        </div>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default ModelExplainer;
