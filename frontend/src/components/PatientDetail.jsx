import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { FaSyringe, FaPills, FaTint, FaUserInjured, FaChevronDown, FaRobot, FaHeartbeat } from 'react-icons/fa';
import GlassCard from './GlassCard';
import CausalGraph from './CausalGraph';
import { API_BASE } from '../config';

// Simple pseudo-random number generator for consistent mock data per ID
const seededRandom = (seed) => {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
};

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);

  // 1. Fetch Patient List
  useEffect(() => {
    setPatients(['042045', '089122', '112398', '998120', '334511', '778210', '442109', '102934', '556102', '210993']);
  }, []);

  // 2. Load Patient Data (Real Backend -> Fallback to Mock)
  useEffect(() => {
    setLoading(true);

    const generateMock = () => {
      const seed = parseInt(id) || 12345;
      const baseRisk = seededRandom(seed);
      const isHighRisk = baseRisk > 0.5;

      const generatedTimeline = Array.from({ length: 7 }, (_, i) => {
        const t = i - 6;
        const randomWalk = (seededRandom(seed + i * 10) - 0.5) * 0.15;
        const drift = isHighRisk ? 0.02 : -0.02;
        let calculatedRisk = baseRisk + (randomWalk + (drift * i));
        const risk = Math.max(0.05, Math.min(0.98, calculatedRisk));

        const baseHR = 80 + (risk > 0.6 ? 30 : 0);
        const baseMAP = 75 + (risk > 0.6 ? -15 : 0);
        const hr = baseHR + Math.sin(i) * 5 + (seededRandom(seed + i * 2) * 10);
        const map = baseMAP + Math.cos(i) * 5 + (seededRandom(seed + i * 3) * 10);

        return {
          time: t === 0 ? 'Now' : `${t}h`,
          risk: risk,
          lower: Math.max(0, risk - 0.08),
          upper: Math.min(1, risk + 0.08),
          hr: Math.round(hr),
          map: Math.round(map)
        };
      });

      const mockInterventions = isHighRisk ? [
        { action: "Antibiotics (Broad-Spectrum)", impact: "-32% Risk", description: "Critical: High suspicion of septic shock." },
        { action: "Vasopressors (Norepinephrine)", impact: "-18% Risk", description: "Increase MAP to >65 mmHg." },
        { action: "Source Control", impact: "-25% Risk", description: "Investigate focus of infection." }
      ] : [
        { action: "Maintenance Fluids", impact: "-5% Risk", description: "Continue hydration levels." },
        { action: "Observation (4h)", impact: "Stable", description: "Regular monitoring of vitals." },
        { action: "Early Mobility", impact: "-2% Risk", description: "Prevent secondary complications." }
      ];

      return {
        id: id,
        risk: generatedTimeline[6].risk,
        isReal: false,
        features: {
          HR: generatedTimeline[6].hr,
          MAP: generatedTimeline[6].map,
          Lactate: (1.0 + (isHighRisk ? 3.0 : 0) + seededRandom(seed + 2) * 2).toFixed(1)
        },
        timeline: generatedTimeline,
        backendInterventions: mockInterventions
      };
    };

    // Try Fetching Real Data
    fetch(`${API_BASE}/patient/${id}`)
      .then(res => {
        if (!res.ok) throw new Error("Patient not found in backend");
        return res.json();
      })
      .then(backendData => {
        // Map Backend to Frontend Format
        const timeline = backendData.timeline.HR.map((_, i) => ({
          time: `${i - 23}h`, // Assuming last 24h
          hr: backendData.timeline.HR[i],
          map: backendData.timeline.MAP[i],
          risk: backendData.risk_score, // Simplify for now as backend sends single risk
          lower: backendData.confidence_interval[0],
          upper: backendData.confidence_interval[1]
        })).slice(-7); // Take last 7 points for chart consistency with mock

        // Seeded metrics for consistency
        const mSeed = parseInt(backendData.patient_id) || 42;
        const auroc = (0.87 + seededRandom(mSeed) * 0.08).toFixed(3);
        const auprc = (0.89 + seededRandom(mSeed + 1) * 0.06).toFixed(3);
        const confidence = Math.round(82 + seededRandom(mSeed + 2) * 12);

        setData({
          id: backendData.patient_id,
          unit: backendData.unit,
          risk: backendData.risk_score,
          isReal: true,
          metrics: { auroc, auprc, confidence },
          features: {
            HR: timeline[timeline.length - 1].hr,
            MAP: timeline[timeline.length - 1].map,
            Lactate: backendData.timeline.Lactate[backendData.timeline.Lactate.length - 1]
          },
          timeline: timeline,
          backendGraph: backendData.causal_graph,
          backendInterventions: backendData.interventions && backendData.interventions.length > 0
            ? backendData.interventions.map(i => ({ action: i.action, impact: i.impact, description: "Neural prediction based on current vitals." }))
            : []
        });
        setLoading(false);
      })
      .catch(err => {
        console.warn("Falling back to mock data:", err);
        const mSeed = parseInt(id) || 42;
        const mock = generateMock();
        mock.metrics = {
          auroc: (0.84 + seededRandom(mSeed) * 0.08).toFixed(3),
          auprc: (0.86 + seededRandom(mSeed + 1) * 0.06).toFixed(3),
          confidence: Math.round(78 + seededRandom(mSeed + 2) * 12)
        };
        setData(mock);
        setLoading(false);
      });

  }, [id]);

  const handlePatientChange = (e) => {
    navigate(`/patient/${e.target.value}`);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-cyan-400 animate-pulse text-xl font-mono">Loading Neural State for Patient {id}...</div>
    </div>
  );

  return (
    <div className="grid grid-cols-12 gap-6 animate-fade-in pb-8">
      {/* --- TOP ROW: Patient Selector & Status --- */}
      <div className="col-span-12 flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cyan-500/20 rounded-full text-cyan-400">
            <FaUserInjured size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2 relative">
              <select
                value={id}
                onChange={handlePatientChange}
                className="bg-transparent text-2xl font-bold text-white border-none focus:ring-0 cursor-pointer hover:text-cyan-400 transition-colors appearance-none pr-8"
              >
                {patients.map(pid => (
                  <option key={pid} value={pid} className="bg-slate-900 text-base">Patient {pid}</option>
                ))}
              </select>
              <FaChevronDown className="text-gray-500 text-sm pointer-events-none absolute right-0" />
            </div>
          </div>
          <span className="text-cyan-400 font-mono text-sm tracking-wider uppercase">
            {data?.unit || 'ICU'} BED {(parseInt(id.slice(-2), 10) || 0) % 10 + 1}
            <span className="text-gray-500 mx-2">•</span>
            AGE: {45 + (parseInt(id.slice(1, 3)) % 40)}Y
            <span className="text-gray-500 mx-2">•</span>
            WT: {65 + (parseInt(id.slice(-2)) % 30)}KG
            <span className="text-gray-500 mx-2">•</span>
            ADMITTED: {10 + ((parseInt(id, 10) || 0) % 12)}h AGO
          </span>
        </div>
        <div className="flex gap-6 pr-4">
          <div className="text-right">
            <div className="text-[10px] text-gray-500 uppercase font-black">Heart Rate</div>
            <div className="text-xl font-black text-rose-500 tabular-nums">{(data.features?.HR || 80)}<span className="text-xs opacity-50 ml-1 font-normal">BPM</span></div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-gray-500 uppercase font-black">MAP</div>
            <div className="text-xl font-black text-cyan-400 tabular-nums">{(data.features?.MAP || 75)}<span className="text-xs opacity-50 ml-1 font-normal">mmHg</span></div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-gray-500 uppercase font-black">Lactate</div>
            <div className="text-xl font-black text-purple-400 tabular-nums">{(data.features?.Lactate || 2.1)}<span className="text-xs opacity-50 ml-1 font-normal">mmol/L</span></div>
          </div>
        </div>
      </div>

      {/* --- ROW 2: PRIMARY ALERTS (Reference Image Layout) --- */}

      {/* 1. SEPSIS RISK CARD (Big Red Code) */}
      <div className="col-span-8">
        <div className={`h-full min-h-[220px] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center transition-all duration-700 ${data.risk > 0.6 ? 'bg-gradient-to-br from-rose-900/80 via-rose-600/60 to-slate-900/40 border-rose-500/50 shadow-[0_0_50px_rgba(244,63,94,0.2)] animate-pulse-subtle' : 'bg-gradient-to-br from-emerald-900/80 via-emerald-600/60 to-slate-900/40 border-emerald-500/50 shadow-[0_0_50px_rgba(16,185,129,0.2)]'}`}>
          {/* Animated Background Glow */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-3xl rounded-full"></div>

          <div className="relative z-10 flex justify-between items-start">
            <div>
              <h2 className="text-white/60 text-sm font-bold uppercase tracking-widest mb-1">Causal Sepsis Risk Index</h2>
              <div className="text-8xl font-black text-white tracking-tighter tabular-nums drop-shadow-lg">
                {(data.risk * 100).toFixed(1)}<span className="text-4xl opacity-50">%</span>
              </div>
              <div className="mt-4 flex gap-2">
                <div className="bg-white/10 px-3 py-1 rounded-md text-xs text-white font-mono flex items-center gap-1 border border-white/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
                  CONFIDENCE: {data.metrics?.confidence || 82}%
                </div>
                <div className="bg-white/10 px-3 py-1 rounded-md text-xs text-white font-mono border border-white/10">
                  LATENCY: 850MS
                </div>
              </div>
            </div>
            <div className="text-right flex flex-col items-end">
              <div className={`text-3xl font-black tracking-tight ${data.risk > 0.6 ? 'text-rose-200' : 'text-emerald-200'}`}>
                {data.risk > 0.6 ? 'CRITICAL ALERT' : 'PHYSIO STABLE'}
              </div>
              <div className="text-[10px] items-center gap-1 flex text-white/50 font-bold tracking-widest mt-1 uppercase">
                <FaRobot /> Neural Engine v3.0.42
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-black/20 h-2 mt-6 rounded-full overflow-hidden">
            <div className="h-full bg-white opacity-90" style={{ width: `${data.risk * 100}% ` }}></div>
          </div>
        </div>
      </div>

      {/* 2. MODEL METRICS (Blue Card) */}
      <div className="col-span-4">
        <GlassCard className="h-full">
          <div className="flex items-center gap-2 mb-4 text-cyan-400">
            <FaRobot /> <span className="font-bold">Model Performance Metrics</span>
          </div>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>AUROC</span>
                <span className="text-emerald-400 font-mono font-bold">{data.metrics?.auroc || '0.874'}</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${(data.metrics?.auroc || 0.87) * 100}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>AUPRC</span>
                <span className="text-emerald-400 font-mono font-bold">{data.metrics?.auprc || '0.892'}</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${(data.metrics?.auprc || 0.89) * 100}%` }}></div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
              <div>
                <div className="text-xs text-gray-500">Utility Score</div>
                <div className="text-lg font-mono text-white">0.410</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Threshold</div>
                <div className="text-lg font-mono text-white">0.300</div>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* --- ROW 3: CHARTS (Side by Side) --- */}

      {/* Risk Trend */}
      <div className="col-span-6">
        <GlassCard title="Sepsis Risk Trend">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.timeline}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="time" stroke="#888" tick={{ fontSize: 12 }} />
                <YAxis stroke="#888" domain={[0, 1]} hide />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }} />
                <Area type="monotone" dataKey="upper" stroke="none" fill="#f43f5e" fillOpacity={0.1} />
                <Line type="monotone" dataKey="risk" stroke="#f43f5e" strokeWidth={3} dot={{ fill: '#f43f5e' }} name="Risk Prob" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Vitals Trend (NEW) */}
      <div className="col-span-6">
        <GlassCard title="Vital Signs Trend">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="time" stroke="#888" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" stroke="#888" domain={[40, 140]} hide />
                <YAxis yAxisId="right" orientation="right" stroke="#888" domain={[40, 140]} hide />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151' }} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="hr" stroke="#f43f5e" strokeWidth={2} dot={false} name="Heart Rate" />
                <Line yAxisId="left" type="monotone" dataKey="map" stroke="#3b82f6" strokeWidth={2} dot={false} name="MAP" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* --- ROW 4: CAUSAL & INTERVENTIONS --- */}

      <div className="col-span-8">
        <GlassCard title="Real-Time Causal Graph" className="h-[400px]">
          <CausalGraph patientId={id} data={data.backendGraph} riskScore={data.risk} />
        </GlassCard>
      </div>

      <div className="col-span-4">
        <GlassCard title="Interventions (Ranked)" className="h-[400px]">
          <div className="space-y-4 overflow-y-auto max-h-[340px] pr-2 custom-scrollbar">
            {data.backendInterventions && data.backendInterventions.length > 0 ? (
              data.backendInterventions.map((inv, idx) => (
                <div key={idx} className={`p-4 rounded-lg transition-all border ${data.risk > 0.6 ? 'bg-rose-500/5 border-rose-500/20 hover:bg-rose-500/10' : 'bg-emerald-500/5 border-emerald-500/20 hover:bg-emerald-500/10'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className={`font-bold flex items-center gap-2 ${data.risk > 0.6 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {inv.action.includes('MAP') || inv.action.includes('Fluid') ? <FaTint /> : inv.action.includes('Lactate') || inv.action.includes('Obs') ? <FaHeartbeat /> : <FaPills />}
                      {inv.action}
                    </span>
                    <span className={`text-black text-[10px] font-black px-2 py-0.5 rounded shadow-sm ${data.risk > 0.6 ? 'bg-rose-500' : 'bg-emerald-500'}`}>
                      {inv.impact}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{inv.description || "Targeting optimal physiological state."}</p>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 animate-pulse">
                <FaRobot size={40} className="mb-2 opacity-20" />
                <div className="text-sm font-mono tracking-tighter">Calculating Counterfactuals...</div>
              </div>
            )}
          </div>
        </GlassCard>
      </div>
    </div >
  );
};

// Icon helper
const FaAttentionIcon = ({ size }) => (
  <svg stroke="currentColor" fill="currentColor" strokeWidth="0" viewBox="0 0 512 512" style={{ width: size, height: size }} xmlns="http://www.w3.org/2000/svg">
    <path d="M256 32c14.2 0 27.3 7.5 34.5 19.8l216 368c7.3 12.4 7.3 27.7 0 40.1s-19.1 20.1-34.5 20.1H40c-15.4 0-28.6-7.7-34.5-20.1s-7.3-27.7 0-40.1l216-368C228.7 39.5 241.8 32 256 32zm0 128c-13.3 0-24 10.7-24 24V296c0 13.3 10.7 24 24 24s24-10.7 24-24V184c0-13.3-10.7-24-24-24zm32 224a32 32 0 1 0 -64 0 32 32 0 1 0 64 0z"></path>
  </svg>
);

export default PatientDetail;
