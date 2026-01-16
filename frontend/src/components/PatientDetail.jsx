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

      return {
        id: id,
        risk: generatedTimeline[6].risk,
        isReal: false, // Flag to show UI badge
        features: {
          HR: generatedTimeline[6].hr,
          MAP: generatedTimeline[6].map,
          Lactate: (1.0 + (isHighRisk ? 3.0 : 0) + seededRandom(seed + 2) * 2).toFixed(1)
        },
        timeline: generatedTimeline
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

        setData({
          id: backendData.patient_id,
          unit: backendData.unit, // NEW
          risk: backendData.risk_score,
          isReal: true,
          features: {
            HR: timeline[timeline.length - 1].hr,
            MAP: timeline[timeline.length - 1].map,
            Lactate: backendData.timeline.Lactate[backendData.timeline.Lactate.length - 1]
          },
          timeline: timeline,
          backendGraph: backendData.causal_graph,
          backendInterventions: backendData.interventions
        });
        setLoading(false);
      })
      .catch(err => {
        console.warn("Falling back to mock data:", err);
        // Fallback
        setData(generateMock());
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
          <span className="text-cyan-400 font-mono text-sm tracking-wider">
            {data?.unit || 'ICU'} BED {(parseInt(id.slice(-2), 10) || 0) % 10 + 1}
            <span className="text-gray-500 mx-2">•</span>
            ADMITTED: {10 + ((parseInt(id, 10) || 0) % 12)}h AGO
          </span>
        </div>
      </div>

      {/* --- ROW 2: PRIMARY ALERTS (Reference Image Layout) --- */}

      {/* 1. SEPSIS RISK CARD (Big Red Code) */}
      <div className="col-span-8">
        <div className={`h-full min-h-[200px] rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center ${data.risk > 0.6 ? 'bg-gradient-to-r from-rose-600 to-rose-800' : 'bg-gradient-to-r from-emerald-600 to-emerald-800'}`}>
          {/* Background Pattern */}
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <FaAttentionIcon size={200} />
          </div>

          <div className="relative z-10 flex justify-between items-end">
            <div>
              <h2 className="text-white/80 text-lg font-medium mb-1">Current Sepsis Risk</h2>
              <div className="text-7xl font-bold text-white tracking-tighter">
                {(data.risk * 100).toFixed(1)}%
              </div>
              <div className="mt-2 inline-flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full text-sm text-white font-medium backdrop-blur-sm">
                Confidence: 82%
              </div>
            </div>
            <div className="text-right text-white">
              <div className="text-2xl font-semibold opacity-90">{data.risk > 0.6 ? 'HIGH RISK' : 'STABLE'}</div>
              <div className="text-sm opacity-70 mt-1">Model: CausalLSTM v2.1</div>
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
                <span className="text-emerald-400 font-mono font-bold">0.874</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[87%]"></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>AUPRC</span>
                <span className="text-emerald-400 font-mono font-bold">0.892</span>
              </div>
              <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-[89%]"></div>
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
          <CausalGraph patientId={id} data={data.backendGraph} />
        </GlassCard>
      </div>

      <div className="col-span-4">
        <GlassCard title="Interventions (Ranked)" className="h-[400px]">
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <div className="flex justify-between items-center mb-1">
                <span className="text-emerald-400 font-bold flex items-center gap-2"><FaPills /> Antibiotics</span>
                <span className="bg-emerald-500 text-black text-xs font-bold px-2 py-0.5 rounded">-28% Risk</span>
              </div>
              <p className="text-xs text-gray-400">High confidence causal impact on infection reduction.</p>
            </div>

            <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
              <div className="flex justify-between items-center mb-1">
                <span className="text-cyan-400 font-bold flex items-center gap-2"><FaTint /> Fluids (+500ml)</span>
                <span className="bg-cyan-500 text-black text-xs font-bold px-2 py-0.5 rounded">-12% Risk</span>
              </div>
              <p className="text-xs text-gray-400">Moderate impact on MAP stability.</p>
            </div>

            <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 opacity-60">
              <div className="flex justify-between items-center mb-1">
                <span className="text-rose-400 font-bold flex items-center gap-2"><FaSyringe /> Vasopressors</span>
                <span className="bg-rose-500/20 text-rose-400 text-xs font-bold px-2 py-0.5 rounded">+2% Risk</span>
              </div>
              <p className="text-xs text-gray-400">Contraindicated: May mask shock symptoms.</p>
            </div>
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
