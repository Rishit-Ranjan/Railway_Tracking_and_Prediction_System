import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import UserTrackPanel from './components/UserTrackPanel';
import AdminControlPanel from './components/AdminControlPanel';
import { RefreshCw, AlertTriangle, Sparkles } from 'lucide-react';
export default function App() {
    const [trains, setTrains] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorOnLoad, setErrorOnLoad] = useState(null);
    // Navigation tabs view
    const [currentTab, setCurrentTab] = useState('user');
    // Quick filters for transit type
    const [selectedType, setSelectedType] = useState('All');
    // Auto-Refresh states for periodic polling
    const [autoRefresh, setAutoRefresh] = useState(false);
    const [isPolling, setIsPolling] = useState(false);
    // Load dispatch database from Server
    const fetchTrains = async (signal) => {
        setLoading(true);
        setErrorOnLoad(null);
        try {
            // Ensure signal is valid if passed via event handler
            const fetchSignal = signal instanceof AbortSignal ? signal : undefined;
            const response = await fetch('/api/trains', { signal: fetchSignal });
            if (!response.ok) {
                throw new Error(`Server returned HTTP ${response.status}`);
            }
            
            const contentType = response.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                throw new Error("The server returned HTML instead of JSON. Ensure your backend is running and the Vite proxy is configured correctly.");
            }

            const data = await response.json();
            setTrains(data);
        }
        catch (err) {
            if (err.name === 'AbortError') return;
            console.error('Failed to load routes database', err);
            setErrorOnLoad(err.message || 'Error executing fetch call to back-end endpoints.');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        const controller = new AbortController();
        const initFetch = async () => {
            await fetchTrains(controller.signal);
        };
        initFetch();
        return () => controller.abort();
    }, []);
    // Polling effect: queries the /api/trains endpoint every 30 seconds when enabled using recursive timeout to avoid overlaps
    useEffect(() => {
        if (!autoRefresh)
            return;
        let timeoutId;
        const poll = async () => {
            setIsPolling(true);
            try {
                const response = await fetch('/api/trains');
                const contentType = response.headers.get("content-type");
                if (response.ok && contentType && contentType.includes("application/json")) {
                    const data = await response.json();
                    setTrains(data);
                }
            }
            catch (err) {
                console.error('Auto-refresh polling failed:', err);
            }
            finally {
                setIsPolling(false);
                timeoutId = setTimeout(poll, 30000);
            }
        };
        poll(); // Trigger immediate fetch when enabled
        return () => clearTimeout(timeoutId);
    }, [autoRefresh]);
    // API Trigger: Update Running conditions
    const handleUpdateTrain = async (id, updatedFields) => {
        try {
            const response = await fetch(`/api/trains/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedFields)
            });
            if (!response.ok) {
                throw new Error('Server reject sync update');
            }
            const updatedTrain = await response.json();
            // Update local state gracefully
            setTrains(prev => prev.map(t => t.id === id ? updatedTrain : t));
        }
        catch (err) {
            console.error('Error synchronizing transit modifications:', err);
            throw err;
        }
    };
    // API Trigger: Remove/Dismantle Route
    const handleDeleteTrain = async (id) => {
        try {
            const response = await fetch(`/api/trains/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) {
                throw new Error('Server reject delete call');
            }
            setTrains(prev => prev.filter(t => t.id !== id));
        }
        catch (err) {
            console.error('Error deleting transit line:', err);
            throw err;
        }
    };
    // API Trigger: Deploys new line stop data
    const handleCreateTrain = async (newTrain) => {
        try {
            const response = await fetch('/api/trains', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTrain)
            });
            if (!response.ok) {
                throw new Error('Server reject new creation schema');
            }
            const savedTrain = await response.json();
            setTrains(prev => [...prev, savedTrain]);
        }
        catch (err) {
            console.error('Error compiling new transit creation:', err);
            throw err;
        }
    };
    // API Trigger: Overwrite to standard seeds
    const handleResetDb = async () => {
        try {
            const response = await fetch('/api/trains/reset', {
                method: 'POST'
            });
            if (!response.ok) {
                throw new Error('Db reset trigger failed');
            }
            const outcome = await response.json();
            setTrains(outcome.trains || outcome);
        }
        catch (err) {
            console.error('Error triggering DB recovery seeds:', err);
            throw err;
        }
    };
    // Filter routes based on header selection (Trains vs Buses)
    const displayedTrains = React.useMemo(() => {
        if (selectedType === 'All')
            return trains;
        return trains.filter(t => t.type === selectedType);
    }, [trains, selectedType]);
    return (<div className="min-h-screen human-crafted-bg text-slate-100 flex flex-col font-sans selection:bg-blue-500/30 selection:text-white relative overflow-hidden" id="app-root-shell">

      {/* Navbar Brand & Toggles */}
      <Navbar currentTab={currentTab} setCurrentTab={(tab) => setCurrentTab(tab)} selectedType={selectedType} setSelectedType={(type) => setSelectedType(type)}/>

      {/* Main Container Core */}
      <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 relative z-10">
        
        {/* Top welcome disclaimer alert banner */}
        <div className="glass-panel p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-500/10 p-3 rounded-2xl border border-blue-500/20 text-blue-400 hidden sm:block shadow-inner">
              <Sparkles className="h-5 w-5 animate-pulse"/>
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center space-x-2">
                <span>Predictive Commuter Network Live</span>
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 font-mono tracking-wider px-2 py-0.5 rounded font-bold uppercase border border-emerald-500/25">Live</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Utilizing statistical environmental analysis factors like atmospheric conditions, track density levels, signaling schedules and velocities to generate accurate ETA predictions.
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 shrink-0 self-end md:self-auto" id="banner-controls-container">
            {/* Custom interactive Auto-Refresh Toggle */}
            <div className="flex items-center space-x-2.5 bg-white/5 border border-white/10 px-3.5 py-2 rounded-xl transition-all hover:bg-white/10 shadow-sm" id="auto-refresh-toggle-container">
              <button type="button" onClick={() => setAutoRefresh(!autoRefresh)} className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-250 ease-in-out focus:outline-none focus:ring-0" style={{ backgroundColor: autoRefresh ? '#22d3ee' : 'rgba(71, 85, 105, 0.5)' }} id="auto-refresh-toggle" aria-pressed={autoRefresh}>
                <span className="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-250 ease-in-out" style={{ transform: autoRefresh ? 'translate(16px)' : 'translate(0px)' }}/>
              </button>
              <button type="button" onClick={() => setAutoRefresh(!autoRefresh)} className="text-xs font-bold text-slate-300 select-none cursor-pointer flex items-center space-x-2 focus:outline-none" id="auto-refresh-toggle-label">
                <span>Auto-Refresh</span>
                {autoRefresh && (<span className={`w-1.5 h-1.5 rounded-full bg-cyan-400 ${isPolling ? 'animate-ping' : 'animate-pulse'}`}/>)}
              </button>
            </div>

            <button id="manual-sync-btn" onClick={() => fetchTrains()} className="px-4 py-2 text-xs bg-white/5 border border-white/10 rounded-xl text-slate-200 hover:bg-white/10 hover:text-white transition-all flex items-center space-x-2 cursor-pointer shadow-md" title="Sync Tracker Matrix">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}/>
              <span className="font-semibold">Sync Live Logs</span>
            </button>
          </div>
        </div>

        {/* Global Loader Indicator */}
        {loading && trains.length === 0 ? (<div className="flex flex-col items-center justify-center py-20 space-y-3">
            <RefreshCw className="h-10 w-10 text-cyan-400 animate-spin"/>
            <p className="text-sm font-mono text-slate-400 font-medium">Querying real-time transit telemetry database...</p>
          </div>) : errorOnLoad ? (<div className="bg-red-950/40 border border-red-500/20 rounded-2xl p-6 text-center space-y-3">
            <AlertTriangle className="h-10 w-10 text-rose-500 mx-auto animate-bounce"/>
            <h3 className="text-md font-bold text-red-200">System Connection Error</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Ensure that your server is running properly or trigger a browser reload. Dev build requires backend synchronization to feed active routes. Error details: <code>{errorOnLoad}</code>
            </p>
            <button onClick={fetchTrains} className="px-4 py-2 bg-rose-900/40 border border-rose-500/30 text-rose-200 text-xs font-semibold rounded-lg hover:bg-rose-900/60 transition-all cursor-pointer">
              Re-establish Connection
            </button>
          </div>) : (
        /* Render Active Dashboards depending on tab */
        <div id="dashboard-content-area">
            {currentTab === 'user' ? (<UserTrackPanel trains={displayedTrains}/>) : (<AdminControlPanel trains={displayedTrains} onUpdateTrain={handleUpdateTrain} onDeleteTrain={handleDeleteTrain} onCreateTrain={handleCreateTrain} onResetDb={handleResetDb}/>)}
          </div>)}
      </main>

      {/* Humble footer */}
      <footer className="border-t border-white/5 bg-slate-950/40 text-slate-500 text-xs py-6" id="app-footer">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 RailTrack Time Tracking & Predictive Intelligence System.</p>
          <div className="flex space-x-4 font-mono text-[10px]">
            <span className="text-slate-500">Full-Stack Node Express & React Engine</span>
          </div>
        </div>
      </footer>
    </div>);
}
