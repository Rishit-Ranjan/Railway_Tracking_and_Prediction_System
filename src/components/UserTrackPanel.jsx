import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Train as LucideTrain, Bus, Clock, MapPin, Search, Info, CloudSun, CloudRain, CloudFog, CloudLightning, Gauge, TrafficCone, HelpCircle, Milestone, Compass } from 'lucide-react';
import { calculatePrediction } from '../utils';
export default function UserTrackPanel({ trains }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTrainId, setSelectedTrainId] = useState(trains[0]?.id || '');
    const [targetStationIndex, setTargetStationIndex] = useState(-1);
    const [showHowItWorks, setShowHowItWorks] = useState(false);
    // Filter trains based on type and query
    const filteredTrains = useMemo(() => {
        return trains.filter(t => {
            const matchQuery = t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.number.includes(searchQuery);
            return matchQuery;
        });
    }, [trains, searchQuery]);

    // Handle selecting a new train
    const handleSelectTrain = useCallback((id) => {
        setSelectedTrainId(id);
        setTargetStationIndex(-1); // Reset to default when switching
    }, []);

    // Derive currently selected train. 
    // Fallback to the first available train if no manual selection exists.
    const selectedTrain = useMemo(() => {
        return trains.find(t => t.id === selectedTrainId) || trains[0];
    }, [trains, selectedTrainId]);

    // Derive the target station index for calculation and UI.
    // This avoids calling setState inside useMemo/render.
    const effectiveStationIndex = useMemo(() => {
        if (!selectedTrain) return -1;
        if (targetStationIndex === -1 || targetStationIndex >= selectedTrain.stations.length) {
            return selectedTrain.stations.length - 1;
        }
        return targetStationIndex;
    }, [selectedTrain, targetStationIndex]);

    // Run predictive computations
    const prediction = useMemo(() => {
        if (!selectedTrain || effectiveStationIndex === -1)
            return null;
        return calculatePrediction(selectedTrain, effectiveStationIndex);
    }, [selectedTrain, effectiveStationIndex]);
    // Get weather icon helper
    const getWeatherIcon = (weather) => {
        switch (weather) {
            case 'Rainy': return <CloudRain className="h-5 w-5 text-blue-400"/>;
            case 'Foggy': return <CloudFog className="h-5 w-5 text-zinc-400"/>;
            case 'Stormy': return <CloudLightning className="h-5 w-5 text-purple-400"/>;
            case 'Clear':
            default:
                return <CloudSun className="h-5 w-5 text-amber-500"/>;
        }
    };
    // Get congestion status colors
    const getCongestionBadgeColor = (congestion) => {
        switch (congestion) {
            case 'Severe': return 'bg-red-900/30 text-red-300 border-red-500/20';
            case 'High': return 'bg-orange-900/30 text-orange-300 border-orange-500/20';
            case 'Medium': return 'bg-yellow-900/30 text-yellow-300 border-yellow-500/20';
            case 'Low':
            default:
                return 'bg-green-900/30 text-green-300 border-green-500/20';
        }
    };
    // Status message level badge colors
    const getStatusBadge = (status, delay) => {
        if (status === 'Cancelled') {
            return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-900/50 text-red-200 border border-red-500/30">Cancelled</span>;
        }
        if (status === 'Arrived') {
            return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-900/50 text-indigo-200 border border-indigo-500/30">Arrived</span>;
        }
        if (delay === 0) {
            return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-900/50 text-emerald-200 border border-emerald-500/30">On Time</span>;
        }
        if (delay < 15) {
            return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-yellow-900/50 text-yellow-200 border border-yellow-500/30">Minor Delay ({delay}m)</span>;
        }
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-900/50 text-rose-200 border border-rose-500/30">Delayed ({delay}m)</span>;
    };
    return (<div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="user-tracker-container">
      {/* Search and Selection Column */}
      <div className="lg:col-span-4 space-y-6">
        <div className="glass-panel rounded-2xl p-5 shadow-xl">
          <h2 className="text-sm font-bold text-white mb-4 flex items-center space-x-2">
            <Search className="h-4.5 w-4.5 text-blue-400"/>
            <span className="tracking-tight">Track Transit Link</span>
          </h2>
          
          <div className="relative">
            <input type="text" placeholder="e.g. 12301 or Airport Express" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full glass-input rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all font-medium"/>
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500"/>
          </div>

          <div className="mt-4 max-h-[340px] overflow-y-auto space-y-2 pr-1" id="transit-dropdown-list">
            {filteredTrains.length === 0 ? (<p className="text-center text-xs text-slate-500 py-8 italic">No matching routes active.</p>) : (filteredTrains.map((item) => (<button key={item.id} onClick={() => handleSelectTrain(item.id)} className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${selectedTrain?.id === item.id
                ? 'bg-white/10 border-blue-400/50 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500/15'
                : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'}`} id={`select-transit-${item.id}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-xl ${item.type === 'Bus' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15' : 'bg-blue-500/10 text-blue-400 border border-blue-500/15'}`}>
                      {item.type === 'Bus' ? <Bus className="h-4 w-4"/> : <LucideTrain className="h-4 w-4"/>}
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-mono font-bold tracking-wider">#{item.number}</div>
                      <div className="text-xs sm:text-sm font-bold text-white truncate max-w-[130px]">{item.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400 font-medium">
                      {item.stations.length} Stops
                    </div>
                    <div className="text-[10px] flex items-center justify-end font-mono font-bold mt-0.5">
                      {item.status === 'Running' ? (<span className="text-emerald-400 flex items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1.5"></span>
                          <span>Active</span>
                        </span>) : (<span className="text-slate-400">{item.status}</span>)}
                    </div>
                  </div>
                </button>)))}
          </div>
        </div>

        {/* Dynamic Bus Mode Notice / Info Banner */}
        <div className="glass-panel-blue rounded-2xl p-5 border border-blue-500/25 shadow-lg">
          <h3 className="text-xs font-bold text-blue-300 flex items-center space-x-2 tracking-wider uppercase">
            <Milestone className="h-4 w-4 text-blue-400"/>
            <span>Multi-transit Upgradability</span>
          </h3>
          <p className="text-slate-300 text-xs mt-3 leading-relaxed">
            This tracking and projection architecture is designed modularly. By implementing simple route attributes, we seamlessly track commuter trains and municipal highway buses concurrently. Select any <strong>COACH or LINE</strong> above to experience bus ETA predictive logic!
          </p>
        </div>
      </div>

      {/* Main Focus: Live Tracker & Predictions */}
      <div className="lg:col-span-8 space-y-6">
        {selectedTrain ? (<>
            {/* Header / Condition Dashboard */}
            <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs bg-blue-500/15 text-blue-300 font-mono border border-blue-500/25 px-2.5 py-0.5 rounded uppercase font-bold tracking-wider">
                      {selectedTrain.type} Route
                    </span>
                    <span className="text-xs text-slate-400 font-mono font-medium">No. {selectedTrain.number}</span>
                  </div>
                  <h1 className="text-2xl font-bold text-white mt-1.5 tracking-tight">{selectedTrain.name}</h1>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center space-x-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
                  <span className="text-xs text-slate-400 font-medium">Current Status:</span>
                  {getStatusBadge(selectedTrain.status, selectedTrain.scheduleDelayMinutes)}
                </div>
              </div>

              {/* Conditions / Weather Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 shadow-inner">
                  <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 font-semibold">
                    <Gauge className="h-4 w-4 text-sky-400"/>
                    <span>Current Speed</span>
                  </div>
                  <p className="text-base font-bold text-white mt-1.5 font-mono">{selectedTrain.speedKmph} <span className="text-xs font-normal text-slate-400 font-sans">km/h</span></p>
                </div>

                <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 shadow-inner">
                  <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 font-semibold">
                    <CloudSun className="h-4 w-4 text-amber-400"/>
                    <span>Atmosphere</span>
                  </div>
                  <div className="flex items-center space-x-1.5 mt-1.5 font-bold text-white text-xs">
                    {getWeatherIcon(selectedTrain.weather)}
                    <span>{selectedTrain.weather}</span>
                  </div>
                </div>

                <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 shadow-inner">
                  <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 font-semibold">
                    <TrafficCone className="h-4 w-4 text-emerald-400"/>
                    <span>Track Traffic</span>
                  </div>
                  <div className="mt-1.5 flex justify-between items-center text-xs">
                    <span className="font-bold text-white">{selectedTrain.congestion}</span>
                    <span className={`w-2 h-2 rounded-full border ${getCongestionBadgeColor(selectedTrain.congestion)}`}/>
                  </div>
                </div>

                <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 shadow-inner">
                  <div className="text-[11px] text-slate-400 flex items-center space-x-1.5 font-semibold">
                    <Compass className="h-4 w-4 text-purple-400"/>
                    <span>Signal Holds</span>
                  </div>
                  <p className="text-sm font-bold text-white mt-1.5 font-mono">
                    {selectedTrain.activeSignalsStopCount === 0
                ? 'None'
                : `${selectedTrain.activeSignalsStopCount} Stop${selectedTrain.activeSignalsStopCount > 1 ? 's' : ''}`}
                  </p>
                </div>
              </div>
            </div>

            {/* Target Station Selection & Predictions */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {/* ETA Prediction Output (Left side - spans 2) */}
              <div className="md:col-span-2 glass-panel-blue rounded-2xl p-6 border border-blue-500/25 shadow-xl flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold tracking-wider text-blue-300 uppercase">Prediction Engine</h3>
                    <button onClick={() => setShowHowItWorks(!showHowItWorks)} className="text-blue-400 hover:text-blue-200 transition-colors p-1" title="Math/Prediction insights">
                      <HelpCircle className="h-4.5 w-4.5"/>
                    </button>
                  </div>

                  {/* Destination Dropdown */}
                  <div className="mt-4">
                    <label className="block text-[11px] font-bold text-slate-400 mb-1.5">Set Destination Station:</label>
                    <select value={effectiveStationIndex} onChange={(e) => setTargetStationIndex(Number(e.target.value))} className="w-full bg-slate-950/80 border border-white/10 text-cyan-300 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-cyan-400 my-1 cursor-pointer">
                      {selectedTrain.stations.map((st, i) => (<option key={st.name + '-' + i} value={i} className="bg-slate-900 text-white font-medium" disabled={i < selectedTrain.currentStationIndex}>
                          {st.name} {i < selectedTrain.currentStationIndex ? '(Passed)' : ''}
                        </option>))}
                    </select>
                  </div>

                  <div className="mt-6 text-center py-5 bg-black/40 rounded-xl border border-white/10">
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Scheduled Arrival</div>
                    <div className="text-base font-mono text-slate-500 line-through mt-0.5">
                      {prediction?.scheduledArrival}
                    </div>

                    <div className="text-[10px] text-cyan-400/80 font-mono tracking-widest uppercase mt-4 font-bold">Predicted ETA</div>
                    <div className="text-4xl font-mono font-black text-cyan-400 mt-1.5 drop-shadow-[0_0_12px_rgba(34,211,238,0.3)]">
                      {prediction?.expectedArrival}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-medium">
                  <div className="text-slate-400 flex items-center space-x-1.5">
                    <Clock className="h-4 w-4 text-cyan-400"/>
                    <span>Est. Travel Delay:</span>
                  </div>
                  <span className={`font-mono font-bold ${prediction && prediction.totalDelayCalculated > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {prediction && prediction.totalDelayCalculated > 0 ? `+${prediction.totalDelayCalculated} mins` : 'On Time'}
                  </span>
                </div>
              </div>

              {/* Dynamic Predictor Coefficient Breakdown (Right side - spans 3) */}
              <div className="md:col-span-3 glass-panel rounded-2xl p-6 shadow-xl space-y-4">
                <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase flex items-center space-x-1.5">
                  <Info className="h-3.5 w-3.5 text-blue-400"/>
                  <span>ETA Prediction factors & metrics</span>
                </h3>

                {prediction ? (<div className="space-y-4 text-xs">
                    {/* Progress Bars for predicting variables */}
                    <div className="space-y-3.5">
                      {/* Base delay */}
                      <div>
                        <div className="flex justify-between text-slate-300 mb-1">
                          <span>Base schedule delay (GPS Measured)</span>
                          <span className="font-mono font-semibold text-slate-100">+{prediction.breakdown.baseDelay}m</span>
                        </div>
                        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                          <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${Math.min(100, (prediction.breakdown.baseDelay / 60) * 100)}%` }}/>
                        </div>
                      </div>

                      {/* Weather Impact */}
                      <div>
                        <div className="flex justify-between text-slate-300 mb-1">
                          <span>Atmospheric Weather Drag ({selectedTrain.weather})</span>
                          <span className="font-mono font-semibold text-slate-100">+{prediction.breakdown.weatherImpact}m</span>
                        </div>
                        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                          <div className="bg-blue-400 h-full rounded-full" style={{ width: `${Math.min(100, (prediction.breakdown.weatherImpact / 30) * 100)}%` }}/>
                        </div>
                      </div>

                      {/* Congestion Impact */}
                      <div>
                        <div className="flex justify-between text-slate-300 mb-1">
                          <span>Route Traffic Congestion ({selectedTrain.congestion})</span>
                          <span className={`font-mono font-semibold ${prediction.breakdown.congestionImpact < 0 ? 'text-emerald-400' : 'text-slate-100'}`}>
                            {prediction.breakdown.congestionImpact > 0 ? '+' : ''}{prediction.breakdown.congestionImpact}m
                          </span>
                        </div>
                        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                          <div className={`${prediction.breakdown.congestionImpact < 0 ? 'bg-emerald-400' : 'bg-red-400'} h-full rounded-full`} style={{
                    width: `${Math.min(100, (Math.abs(prediction.breakdown.congestionImpact) / 30) * 100)}%`
                }}/>
                        </div>
                      </div>

                      {/* Stop Hold signals Delay */}
                      {selectedTrain.activeSignalsStopCount > 0 && (<div>
                          <div className="flex justify-between text-slate-300 mb-1">
                            <span>Signal Hold Delay ({selectedTrain.activeSignalsStopCount} stops)</span>
                            <span className="font-mono font-semibold text-slate-100">+{prediction.breakdown.signalDelay}m</span>
                          </div>
                          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                            <div className="bg-purple-400 h-full rounded-full" style={{ width: `${Math.min(100, (prediction.breakdown.signalDelay / 15) * 100)}%` }}/>
                          </div>
                        </div>)}

                      {/* Speed Recovery */}
                      <div>
                        <div className="flex justify-between text-slate-300 mb-1">
                          <span>Engine Power / Velocity Correction</span>
                          <span className={`font-mono font-semibold ${prediction.breakdown.speedRecovery < 0 ? 'text-emerald-400' : 'text-orange-400'}`}>
                            {prediction.breakdown.speedRecovery > 0 ? '+' : ''}{prediction.breakdown.speedRecovery}m
                          </span>
                        </div>
                        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                          <div className={`${prediction.breakdown.speedRecovery <= 0 ? 'bg-emerald-400' : 'bg-orange-500'} h-full rounded-full`} style={{ width: `${Math.min(100, (Math.abs(prediction.breakdown.speedRecovery) / 30) * 100)}%` }}/>
                        </div>
                      </div>
                    </div>

                    {/* Explanatory text card */}
                    <div className="bg-white/5 p-3.5 rounded-xl border border-white/10 text-slate-300 text-xs leading-relaxed italic">
                      "{prediction.explanation}"
                    </div>
                  </div>) : (<p className="text-slate-400 text-xs">Choose a destination to view computations.</p>)}
              </div>
            </div>

            {/* Micro mathematical explanation collapses */}
            <AnimatePresence>
              {showHowItWorks && (<motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="glass-panel-heavy p-5 rounded-2xl shadow-inner overflow-hidden text-xs text-slate-300 space-y-3">
                  <p className="font-bold text-blue-400 flex items-center space-x-2 text-sm">
                    <HelpCircle className="h-4.5 w-4.5"/>
                    <span>How RailTrack predictions Work (Regressive Statistical Dispatch)</span>
                  </p>
                  <p className="leading-relaxed text-slate-300">
                    Our system rejects standard linear ETA modeling that merely adds distance/speed. Instead, it computes live, dynamic delay preservation values:
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-slate-400">
                    <li><strong>Baseline Delay Impact:</strong> Reads current GPS delays measured on the live link.</li>
                    <li><strong>Weather Drag:</strong> Amplifies baseline tracking schedules dynamically based on atmospheric conditions (Foggy adds 9 mins/100km, Stormy adds 15 mins/100km).</li>
                    <li><strong>Congestion Interlocks:</strong> Checks remaining route density. Severe traffic increases transit times by up to 12% across remaining segments.</li>
                    <li><strong>Line Speed Correction:</strong> Compares active velocity ({selectedTrain.speedKmph} km/h) against the schedule benchmark (Train standard speed: 75km/h, Bus: 45km/h) to recover delay using thermodynamic acceleration.</li>
                  </ol>
                </motion.div>)}
            </AnimatePresence>

            {/* Interactive Physical Visual Track (Sequence Map) */}
            <div className="glass-panel rounded-2xl p-6 shadow-xl">
              <h2 className="text-sm font-bold text-white mb-6 flex items-center space-x-2">
                <MapPin className="h-4.5 w-4.5 text-blue-400"/>
                <span>Line Station Sequence Track Visualizer</span>
              </h2>

              {/* Vertical list of stops acting as a track */}
              <div className="relative pl-8 sm:pl-10 space-y-6">
                {/* Visual back-line path */}
                <div className="absolute left-[13px] sm:left-[17px] top-2 bottom-2 w-1 bg-white/10 z-0 rounded-full"/>
                
                {/* Dynamically layered active line path matching current train position */}
                {selectedTrain.currentStationIndex > 0 && (<div className="absolute left-[13px] sm:left-[17px] top-2 w-1 bg-cyan-500 z-0 rounded-full transition-all duration-300" style={{
                    height: `${(selectedTrain.currentStationIndex / (selectedTrain.stations.length - 1)) * 95}%`
                }}/>)}

                {selectedTrain.stations.map((st, i) => {
                const isCurrent = i === selectedTrain.currentStationIndex;
                const isPassed = i < selectedTrain.currentStationIndex;
                const isTarget = i === effectiveStationIndex;
                let nodeColor = 'border-white/15 bg-white/5 text-slate-400';
                let pulseEffect = false;
                if (isCurrent) {
                    nodeColor = 'border-cyan-400 bg-cyan-400 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.6)]';
                    pulseEffect = true;
                }
                else if (isPassed) {
                    nodeColor = 'border-white/20 bg-white/15 text-white/70';
                }
                else if (isTarget) {
                    nodeColor = 'border-blue-400 bg-black/40 text-blue-300 font-bold shadow-[0_0_10px_rgba(59,130,246,0.3)]';
                }
                return (<div key={st.name + '-' + i} className={`relative flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 rounded-xl border transition-all ${isCurrent
                        ? 'bg-white/10 border-cyan-400/30 shadow-lg shadow-cyan-500/10'
                        : isTarget
                            ? 'bg-blue-950/20 border-blue-400/30'
                            : isPassed
                                ? 'bg-white/3 border-white/5 opacity-70'
                                : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'}`}>
                      {/* Left circular node indicator */}
                      <span className={`absolute -left-[30px] sm:-left-[32px] top-4.5 w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-mono z-10 font-black transition-all ${nodeColor}`}>
                        {pulseEffect ? (selectedTrain.type === 'Bus' ? <Bus className="h-3.5 w-3.5"/> : <LucideTrain className="h-3.5 w-3.5"/>) : i + 1}
                        
                        {pulseEffect && (<span className="absolute -inset-1 rounded-full bg-cyan-400/30 animate-ping z-[-1]"/>)}
                      </span>

                      {/* Station Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className={`text-sm font-semibold truncate ${isCurrent ? 'text-cyan-400' : isPassed ? 'text-slate-400' : 'text-slate-100'}`}>
                            {st.name}
                          </h4>
                          {isCurrent && (<span className="px-2 py-0.5 text-[8px] uppercase font-mono bg-cyan-500/20 text-cyan-300 rounded font-bold border border-cyan-500/30">
                              Current Stop
                            </span>)}
                          {isTarget && (<span className="px-2 py-0.5 text-[8px] uppercase font-mono bg-blue-500/20 text-blue-300 rounded font-bold border border-blue-500/30">
                              Target Goal
                            </span>)}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                          <span className="font-mono font-medium">Platform {st.platform || '1'}</span>
                          <span className="text-slate-700">•</span>
                          <span>{st.distanceKm} km accumulated</span>
                        </div>
                      </div>

                      {/* Scheduled and ETA block */}
                      <div className="flex items-center space-x-6 sm:space-x-8 mt-3 sm:mt-0 font-mono text-xs border-t border-white/5 sm:border-0 pt-3 sm:pt-0">
                        <div>
                          <div className="text-[9px] text-slate-500 uppercase font-sans font-bold">SCH ARRIVAL</div>
                          <div className="text-slate-300 font-medium">{st.scheduledArrival === '--:--' ? 'Origin' : st.scheduledArrival}</div>
                        </div>

                        <div>
                          <div className="text-[9px] text-slate-500 uppercase font-sans font-bold">SCH DEPARTURE</div>
                          <div className="text-slate-300 font-medium">{st.scheduledDeparture === '--:--' ? 'Terminus' : st.scheduledDeparture}</div>
                        </div>

                        <div className="text-right min-w-[75px]">
                          <div className="text-[9px] text-cyan-500 font-sans font-bold uppercase tracking-wider">PREDICTED</div>
                          <div className={`font-bold text-xs ${isPassed ? 'text-slate-500' : 'text-cyan-400'}`}>
                            {isPassed
                        ? '--:--'
                        : calculatePrediction(selectedTrain, i).expectedArrival}
                          </div>
                        </div>
                      </div>
                    </div>);
            })}
              </div>
            </div>
          </>) : (<div className="glass-panel rounded-2xl p-12 shadow-xl text-center space-y-4">
            <LucideTrain className="h-10 w-10 text-slate-500 mx-auto animate-pulse"/>
            <div className="text-slate-300 font-semibold text-lg">No active transit line matched</div>
            <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
              Please search for another train or check under administration module to add a new route into the tracking network.
            </p>
          </div>)}
      </div>
    </div>);
}
