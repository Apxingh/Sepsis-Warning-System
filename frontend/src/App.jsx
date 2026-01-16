import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Layout from './components/Layout';
import GlassCard from './components/GlassCard';
import CausalGraph from './components/CausalGraph';
import PatientDetail from './components/PatientDetail';
import ModelExplainer from './components/ModelExplainer';
import { API_BASE } from './config';
import './index.css';

// --- Dashboard View ---
const Dashboard = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('Connecting to Real Backend...');

  // Mock fallback
  const mockPatients = [
    { id: '042045', risk: 0.89, unit: 'SICU', trend: 'up' },
    { id: '089122', risk: 0.76, unit: 'MICU', trend: 'stable' },
    { id: '112398', risk: 0.45, unit: 'SICU', trend: 'down' },
    { id: '998120', risk: 0.92, unit: 'CCU', trend: 'up' },
    { id: '334511', risk: 0.12, unit: 'MICU', trend: 'stable' },
    { id: '778210', risk: 0.65, unit: 'SICU', trend: 'up' },
    { id: '442109', risk: 0.30, unit: 'CCU', trend: 'down' },
    { id: '102934', risk: 0.05, unit: 'MICU', trend: 'stable' },
    { id: '556102', risk: 0.82, unit: 'SICU', trend: 'up' },
    { id: '210993', risk: 0.55, unit: 'MICU', trend: 'stable' }
  ];

  useEffect(() => {
    fetch(`${API_BASE}/patients`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          // Map backend response format to UI format if needed
          // Backend returns: { id, admission_time, unit, risk_score, alert_status }
          const mapped = data.map(p => ({
            id: p.id,
            risk: p.risk_score,
            unit: p.unit,
            trend: p.risk_score > 0.7 ? 'up' : 'stable'
          }));
          setPatients(mapped);
          setStatus('Live Data Loaded');
        } else {
          console.warn("Backend returned empty list, using mock.");
          setStatus('Backend Empty - Using Mock Data');
          setPatients(mockPatients);
        }
      })
      .catch(err => {
        console.error("Backend Fetch Error:", err);
        setStatus('Connection Failed - Using Mock Data');
        setPatients(mockPatients);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="grid grid-cols-12 gap-6 animate-fade-in pb-8">
      {/* Header / Stats Row */}
      <div className="col-span-12 mb-2 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">ICU Ward Overview</h1>
          <p className="text-gray-400">Real-time Causal Sepsis Monitoring</p>
        </div>
        <div className={`text-sm font-bold px-4 py-2 rounded-full shadow-lg border ${status.includes('Live') ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-amber-600 border-amber-400 text-white'}`}>
          {status.includes('Live') ? '● LIVE DATA ACTIVE' : '⚠ USING MOCK DATA (BACKEND EMPTY)'}
        </div>
      </div>

      {/* Main Causal Map - Centerpiece */}
      <div className="col-span-8">
        <GlassCard className="h-[500px]" title="Active Causal Pathways (Ward Aggregate)">
          <CausalGraph />
        </GlassCard>
      </div>

      {/* High Risk Alerts */}
      <div className="col-span-4 flex flex-col gap-6">
        <GlassCard title="High Risk Patients" className="flex-1 overflow-y-auto max-h-[500px]">
          <div className="space-y-3">
            {patients.sort((a, b) => b.risk - a.risk).map(p => (
              <Link key={p.id} to={`/patient/${p.id}`} className="block group">
                <div className={`
                    flex justify-between items-center p-3 rounded-lg border-l-4 transition-all
                    ${p.risk > 0.8 ? 'bg-rose-500/10 border-rose-500 hover:bg-rose-500/20' :
                    p.risk > 0.5 ? 'bg-amber-500/10 border-amber-500 hover:bg-amber-500/20' :
                      'bg-emerald-500/10 border-emerald-500 hover:bg-emerald-500/20'}
                `}>
                  <div>
                    <div className="font-bold text-white group-hover:text-cyan-400 transition-colors">Patient {p.id}</div>
                    <div className="text-xs text-gray-400">{p.unit}</div>
                  </div>
                  <div className="text-right">
                    <div className={`font-mono font-bold text-lg
                        ${p.risk > 0.8 ? 'text-rose-500' :
                        p.risk > 0.5 ? 'text-amber-500' :
                          'text-emerald-500'}
                    `}>
                      {(p.risk * 100).toFixed(0)}%
                    </div>
                    <div className="text-[10px] text-gray-500 uppercase tracking-wide">{p.trend}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </GlassCard>

        <GlassCard title="System Status">
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-2">
              <div className="text-2xl font-bold text-emerald-400">98%</div>
              <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Uptime</div>
            </div>
            <div className="text-center p-2 border-l border-white/10">
              <div className="text-2xl font-bold text-cyan-400">1.2s</div>
              <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Latency</div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

// --- Main App Entry ---
function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/patient/:id" element={<PatientDetail />} />
          <Route path="/causal-models" element={<ModelExplainer />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
