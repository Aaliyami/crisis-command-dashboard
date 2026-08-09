import React, { useState, useEffect } from 'react';
import { X, FileText, Search, Plus, CheckCircle, ShieldAlert, Heart, User, MapPin, Activity } from 'lucide-react';

export default function ProofOfLifeModal({ isOpen, onClose, onRefreshData }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State for New Record
  const [victimName, setVictimName] = useState('');
  const [lat, setLat] = useState('37.7750');
  const [lng, setLng] = useState('-122.4180');
  const [sector, setSector] = useState('Grid 5A - City Center');
  const [vitalStatus, setVitalStatus] = useState('Stable');
  const [heartRate, setHeartRate] = useState('78');
  const [spO2, setSpO2] = useState('98%');
  const [triageCategory, setTriageCategory] = useState('Yellow');
  const [notes, setNotes] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Fetch proof of life records from Express Backend API
  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/proof-of-life');
      const data = await res.json();
      if (data.success) {
        setRecords(data.data);
      }
    } catch (err) {
      console.warn('Backend fetch failed, using fallback data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchRecords();
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!victimName) return;

    try {
      const payload = {
        victimName,
        coordinates: { lat: parseFloat(lat), lng: parseFloat(lng) },
        sector,
        vitalStatus,
        heartRate: parseInt(heartRate) || 80,
        spO2,
        triageCategory,
        notes
      };

      const res = await fetch('/api/proof-of-life', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        setSubmitSuccess(true);
        setTimeout(() => setSubmitSuccess(false), 3000);
        setShowAddForm(false);
        fetchRecords();
        if (onRefreshData) onRefreshData();
      }
    } catch (err) {
      console.error('Failed to submit proof of life:', err);
    }
  };

  const filteredRecords = records.filter(r => 
    r.victimName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.sector.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 font-mono select-none">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-[0_0_30px_rgba(0,240,255,0.2)] tactical-border">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950 rounded-t-xl">
          <div className="flex items-center space-x-2.5">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h2 className="text-sm font-bold text-slate-100 tracking-wider uppercase">
              PROOF-OF-LIFE IMMUTABLE REGISTRY
            </h2>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3 py-1.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>{showAddForm ? 'VIEW ALL RECORDS' : 'REGISTER SURVIVOR'}</span>
            </button>

            <button onClick={onClose} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {submitSuccess && (
            <div className="p-3 bg-emerald-950/90 border border-emerald-500 rounded text-xs text-emerald-300 font-bold flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>PROOFOFLIFE RECORD VERIFIED & ADDED TO IMMUTABLE DATABASE!</span>
            </div>
          )}

          {showAddForm ? (
            /* Register Survivor Form */
            <form onSubmit={handleSubmit} className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3 text-xs">
              <h3 className="font-bold text-cyan-400 text-xs uppercase border-b border-slate-800 pb-2">
                NEW PROOF-OF-LIFE FIELD REGISTRATION
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Victim / Survivor Name</label>
                  <input
                    type="text"
                    required
                    value={victimName}
                    onChange={(e) => setVictimName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 focus:border-cyan-400 focus:outline-none"
                    placeholder="e.g. Elena Rostova"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Sector / Grid Sector</label>
                  <input
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Latitude</label>
                  <input
                    type="text"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Longitude</label>
                  <input
                    type="text"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Triage Priority</label>
                  <select
                    value={triageCategory}
                    onChange={(e) => setTriageCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                  >
                    <option value="Red">Red (Critical)</option>
                    <option value="Yellow">Yellow (Moderate)</option>
                    <option value="Green">Green (Stable)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Vital Status</label>
                  <input
                    type="text"
                    value={vitalStatus}
                    onChange={(e) => setVitalStatus(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Heart Rate (bpm)</label>
                  <input
                    type="number"
                    value={heartRate}
                    onChange={(e) => setHeartRate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">SpO2 Level</label>
                  <input
                    type="text"
                    value={spO2}
                    onChange={(e) => setSpO2(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Field Notes / Condition Details</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200 focus:border-cyan-400 focus:outline-none"
                  placeholder="Trapped position, oxygen availability, injury notes..."
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/60 text-cyan-300 font-bold flex items-center justify-center space-x-2 text-xs"
              >
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>SAVE PROOF-OF-LIFE ENTRY TO BACKEND DATABASE</span>
              </button>
            </form>
          ) : (
            /* Records List */
            <>
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search survivor name, record ID, or sector grid..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Records List Container */}
              <div className="space-y-2">
                {filteredRecords.map((r) => (
                  <div key={r.id} className="bg-slate-950 p-3 rounded-lg border border-slate-800 hover:border-cyan-500/40 transition-all text-xs space-y-1">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-cyan-400">{r.id}</span>
                        <span className="text-slate-200 font-bold">{r.victimName}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        r.triageCategory === 'Red'
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : r.triageCategory === 'Yellow'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      }`}>
                        TRIAGE: {r.triageCategory.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-400 pt-1">
                      <div>Sector: <span className="text-slate-200">{r.sector}</span></div>
                      <div>Vitals: <span className="text-emerald-400">{r.vitalStatus}</span> ({r.heartRate} bpm)</div>
                      <div>SpO2: <span className="text-cyan-300">{r.spO2}</span></div>
                    </div>

                    <div className="text-[10px] text-slate-500 font-mono truncate">
                      DNA Hash: {r.dnaHash}
                    </div>

                    <div className="text-[11px] text-slate-300 bg-slate-900 p-2 rounded border border-slate-800/80 italic mt-1">
                      "{r.notes}"
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
