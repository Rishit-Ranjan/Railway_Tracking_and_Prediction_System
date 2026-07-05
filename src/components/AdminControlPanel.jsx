import { useState } from 'react';
import { Plus, Trash, Edit2, Play, AlertTriangle, RefreshCw, ShieldAlert, X, Save, Activity, Train as LucideTrain, Bus } from 'lucide-react';
export default function AdminControlPanel({ trains, onUpdateTrain, onDeleteTrain, onCreateTrain, onResetDb }) {
    // Editing state
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    // Dynamic creator form state
    const [showCreator, setShowCreator] = useState(false);
    const [creatorForm, setCreatorForm] = useState({
        number: '',
        name: '',
        type: 'Train',
        stations: [
            { name: 'Source Junction', distanceKm: 0, scheduledArrival: '--:--', scheduledDeparture: '09:00', platform: '1' },
            { name: 'Halt Station', distanceKm: 80, scheduledArrival: '10:15', scheduledDeparture: '10:18', platform: '2' },
            { name: 'Gateway Depot', distanceKm: 150, scheduledArrival: '11:30', scheduledDeparture: '11:35', platform: '1' },
            { name: 'Terminal Destination', distanceKm: 240, scheduledArrival: '13:00', scheduledDeparture: '--:--', platform: '3' }
        ]
    });
    // Simple feedback message
    const [message, setMessage] = useState(null);
    const [isResetting, setIsResetting] = useState(false);
    const showFeedback = (text, error = false) => {
        setMessage({ text, error });
        setTimeout(() => setMessage(null), 4000);
    };
    // Start Editing specific train info
    const handleStartEdit = (train) => {
        setEditingId(train.id);
        setEditForm({ ...train });
    };
    // Handle Edit click save
    const handleSaveEdit = async () => {
        if (!editingId)
            return;
        try {
            await onUpdateTrain(editingId, editForm);
            setEditingId(null);
            showFeedback('Transit running matrix updated successfully.');
        }
        catch {
            showFeedback('Failed to update details.', true);
        }
    };
    // Quick Action Simulation Tick (Step all moving active transits by 1 station)
    const handleFastForwardSimulation = async () => {
        let affected = 0;
        for (const train of trains) {
            if (train.status === 'Running' || train.status === 'Delayed') {
                const nextIndex = train.currentStationIndex + 1;
                if (nextIndex < train.stations.length) {
                    const isTerminus = nextIndex === train.stations.length - 1;
                    const updatedStatus = isTerminus ? 'Arrived' : train.status;
                    const updatedSpeed = isTerminus ? 0 : train.speedKmph;
                    await onUpdateTrain(train.id, {
                        currentStationIndex: nextIndex,
                        status: updatedStatus,
                        speedKmph: updatedSpeed
                    });
                    affected++;
                }
            }
        }
        if (affected > 0) {
            showFeedback(`Simulation Tick triggered! Staged ${affected} running routes ahead by 1 station stop.`);
        }
        else {
            showFeedback('No running transits are eligible to advance (either scheduled or arrived).', true);
        }
    };
    // Quick trigger: add delay to all running trains
    const handleAddMassDelay = async () => {
        let affected = 0;
        for (const train of trains) {
            if (train.status === 'Running' || train.status === 'Delayed' || train.status === 'Scheduled') {
                const currentDelay = train.scheduleDelayMinutes;
                await onUpdateTrain(train.id, {
                    scheduleDelayMinutes: currentDelay + 15,
                    status: 'Delayed'
                });
                affected++;
            }
        }
        showFeedback(`Added 15-minute travel delays to ${affected} route${affected > 1 ? 's' : ''}.`);
    };
    const handleResetDb = async () => {
        setIsResetting(true);
        try {
            await onResetDb();
            showFeedback('Database fully restored to original simulation seeds.');
        }
        catch {
            showFeedback('Error resetting database.', true);
        }
        finally {
            setIsResetting(false);
        }
    };
    // Create customized station stop row modifications
    const handleStationFieldChange = (idx, field, value) => {
        const updatedStations = [...creatorForm.stations];
        updatedStations[idx] = {
            ...updatedStations[idx],
            [field]: field === 'distanceKm' ? Number(value) : value
        };
        setCreatorForm({ ...creatorForm, stations: updatedStations });
    };
    const handleAddNewCreatorStation = () => {
        const defaultLastDist = creatorForm.stations[creatorForm.stations.length - 1]?.distanceKm || 100;
        const newStation = {
            name: 'Dynamic Halt Point',
            distanceKm: defaultLastDist + 40,
            scheduledArrival: '14:20',
            scheduledDeparture: '14:25',
            platform: '1'
        };
        setCreatorForm({
            ...creatorForm,
            stations: [...creatorForm.stations, newStation]
        });
    };
    const handleRemoveCreatorStation = (idx) => {
        if (creatorForm.stations.length <= 2) {
            showFeedback('Transit lines must configure at least 2 station stops (Source & Destination).', true);
            return;
        }
        const updated = creatorForm.stations.filter((_, i) => i !== idx);
        setCreatorForm({ ...creatorForm, stations: updated });
    };
    const handleCreateRouteSubmit = async (e) => {
        e.preventDefault();
        if (!creatorForm.number || !creatorForm.name) {
            showFeedback('Please fill out route identifier number and service name.', true);
            return;
        }
        const newTrain = {
            id: `${creatorForm.type === 'Bus' ? 'bs' : 'tr'}-${creatorForm.number}-${Date.now().toString().slice(-4)}`,
            number: creatorForm.number,
            name: creatorForm.name,
            type: creatorForm.type,
            currentStationIndex: 0,
            speedKmph: creatorForm.type === 'Bus' ? 50 : 80,
            lastUpdated: new Date().toISOString(),
            scheduleDelayMinutes: 0,
            weather: 'Clear',
            congestion: 'Low',
            activeSignalsStopCount: 0,
            status: 'Scheduled',
            stations: creatorForm.stations
        };
        try {
            await onCreateTrain(newTrain);
            setShowCreator(false);
            // Reset creator form fields
            setCreatorForm({
                number: '',
                name: '',
                type: 'Train',
                stations: [
                    { name: 'Source Junction', distanceKm: 0, scheduledArrival: '--:--', scheduledDeparture: '09:00', platform: '1' },
                    { name: 'Halt Station', distanceKm: 80, scheduledArrival: '10:15', scheduledDeparture: '10:18', platform: '2' },
                    { name: 'Gateway Depot', distanceKm: 150, scheduledArrival: '11:30', scheduledDeparture: '11:35', platform: '1' },
                    { name: 'Terminal Destination', distanceKm: 240, scheduledArrival: '13:00', scheduledDeparture: '--:--', platform: '3' }
                ]
            });
            showFeedback(`Successfully deployed service #${newTrain.number} to the live tracking board.`);
        }
        catch {
            showFeedback('Failed to registers new route on server.', true);
        }
    };
    return (<div className="space-y-6" id="admin-panel-container">
      {/* Toast Alert Feedbacks */}
      {message && (<div className={`p-4 rounded-xl border flex items-center justify-between text-xs transition-opacity ${message.error
                ? 'bg-rose-950/40 text-rose-200 border-rose-500/20'
                : 'bg-emerald-950/40 text-emerald-200 border-emerald-500/20'}`}>
          <div className="flex items-center space-x-2">
            <ShieldAlert className="h-4 w-4"/>
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-slate-400 hover:text-white">
            <X className="h-4 w-4"/>
          </button>
        </div>)}

      {/* Control Sandbox Toolbar */}
      <div className="glass-panel rounded-2xl p-6 shadow-xl">
        <h2 className="text-sm font-bold text-white mb-4 flex items-center space-x-2">
          <Activity className="h-5 w-5 text-blue-400"/>
          <span>Real-Time Dispatches & Simulation Sandbox</span>
        </h2>
        
        <div className="flex flex-wrap gap-3">
          <button onClick={handleFastForwardSimulation} className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-xl flex items-center space-x-2 hover:from-blue-500 hover:to-indigo-500 transition-all shadow-md shadow-blue-500/10 cursor-pointer" id="sim-dispatch-tick">
            <Play className="h-4 w-4"/>
            <span>Advancement Simulator Tick (Advance 1 Stop)</span>
          </button>

          <button onClick={handleAddMassDelay} className="px-4 py-2.5 bg-white/5 border border-white/10 text-cyan-300 text-xs font-bold rounded-xl flex items-center space-x-2 hover:bg-white/10 transition-all cursor-pointer" id="sim-mass-delay">
            <AlertTriangle className="h-4 w-4 text-rose-400 animate-pulse"/>
            <span>Inject +15m Grid Delay</span>
          </button>

          <button disabled={isResetting} onClick={handleResetDb} className="px-4 py-2.5 bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold rounded-xl flex items-center space-x-2 hover:bg-white/10 transition-colors disabled:opacity-50 cursor-pointer">
            <RefreshCw className={`h-3.5 w-3.5 ${isResetting ? 'animate-spin text-cyan-400' : 'text-slate-400'}`}/>
            <span>Restore Default DB</span>
          </button>

          <button onClick={() => setShowCreator(!showCreator)} className="ml-auto px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold rounded-xl flex items-center space-x-2 transition-all shadow-md shadow-blue-500/15 cursor-pointer">
            <Plus className="h-4 w-4"/>
            <span>Register New Route</span>
          </button>
        </div>
      </div>

      {/* Dynamic Route Registration Form */}
      {showCreator && (<div className="glass-panel rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Plus className="h-5 w-5 text-blue-400"/>
              <span>Route Registration System & Stops Builder</span>
            </h3>
            <button onClick={() => setShowCreator(false)} className="text-slate-400 hover:text-white p-1">
              <X className="h-4 w-4"/>
            </button>
          </div>

          <form onSubmit={handleCreateRouteSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Service Number / ID</label>
                <input type="text" required placeholder="e.g. 12953 / EXP-919" value={creatorForm.number} onChange={(e) => setCreatorForm({ ...creatorForm, number: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"/>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Transit Service Name</label>
                <input type="text" required placeholder="e.g. Gatiman Express / Metro Commuter Express" value={creatorForm.name} onChange={(e) => setCreatorForm({ ...creatorForm, name: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"/>
              </div>

              <div className="md:col-span-1">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Transit Type</label>
                <select value={creatorForm.type} onChange={(e) => setCreatorForm({ ...creatorForm, type: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer">
                  <option value="Train" className="bg-slate-900 text-white font-medium">Train</option>
                  <option value="Bus" className="bg-slate-900 text-white font-medium">Bus</option>
                </select>
              </div>
            </div>

            {/* Stations Array Builder */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-400">Configure Line Station Stops & distances</label>
                <button type="button" onClick={handleAddNewCreatorStation} className="text-blue-400 hover:text-blue-200 text-xs flex items-center space-x-1 font-bold">
                  <Plus className="h-3 w-3"/>
                  <span>Add Stop</span>
                </button>
              </div>

              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                {creatorForm.stations.map((st, i) => (<div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-white/5 p-2 rounded-xl border border-white/10">
                    <div className="md:col-span-1 text-center font-mono text-xs text-slate-400 font-bold">
                      #{i + 1}
                    </div>

                    <div className="md:col-span-3">
                      <input type="text" required placeholder="Stop Name" value={st.name} onChange={(e) => handleStationFieldChange(i, 'name', e.target.value)} className="w-full bg-slate-950/80 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white"/>
                    </div>

                    <div className="md:col-span-2">
                      <input type="number" required placeholder="Cumulative KM" value={st.distanceKm} onChange={(e) => handleStationFieldChange(i, 'distanceKm', e.target.value)} className="w-full bg-slate-950/80 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white font-mono"/>
                    </div>

                    <div className="md:col-span-2">
                      <input type="text" required placeholder="Arrival (HH:MM)" value={st.scheduledArrival} onChange={(e) => handleStationFieldChange(i, 'scheduledArrival', e.target.value)} className="w-full bg-slate-950/80 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white font-mono"/>
                    </div>

                    <div className="md:col-span-2">
                      <input type="text" required placeholder="Departure (HH:MM)" value={st.scheduledDeparture} onChange={(e) => handleStationFieldChange(i, 'scheduledDeparture', e.target.value)} className="w-full bg-slate-950/80 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white font-mono"/>
                    </div>

                    <div className="md:col-span-1">
                      <input type="text" required placeholder="Plat" value={st.platform} onChange={(e) => handleStationFieldChange(i, 'platform', e.target.value)} className="w-full bg-slate-950/80 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white text-center"/>
                    </div>

                    <div className="md:col-span-1 text-center font-bold">
                      <button type="button" onClick={() => handleRemoveCreatorStation(i)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer">
                        <Trash className="h-3.5 w-3.5"/>
                      </button>
                    </div>
                  </div>))}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setShowCreator(false)} className="px-4 py-2 bg-white/5 border border-white/10 text-slate-350 rounded-xl text-xs font-semibold hover:bg-white/10 transition-all cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-blue-500 hover:bg-blue-400 text-white rounded-xl text-xs font-bold transition-all cursor-pointer" id="create-transit-submit-btn">
                Deploy Route Info
              </button>
            </div>
          </form>
        </div>)}

      {/* Master Transits Directory list with inline editor */}
      <div className="glass-panel rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4.5 border-b border-white/10 bg-white/5 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white tracking-tight">Railway Corridor Tracking Registry</h3>
          <span className="text-xs bg-slate-950/60 border border-white/10 text-cyan-300 px-3 py-1 rounded-full font-mono font-medium">
            {trains.length} Active System Corridors
          </span>
        </div>

        <div className="divide-y divide-white/10 max-h-[700px] overflow-y-auto">
          {trains.map((train) => {
            const isEditing = editingId === train.id;
            return (<div key={train.id} className="p-6 transition-colors hover:bg-white/5" id={`admin-row-${train.id}`}>
                {isEditing ? (
                /* Active Live Running parameter modifier */
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm font-bold text-cyan-400">#{train.number}</span>
                        <h4 className="text-sm font-bold text-white">{train.name}</h4>
                      </div>
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Interactive modifier frame</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-black/45 p-4 rounded-xl border border-white/10">
                      {/* Current location station index edit */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1.5">Current Station Block</label>
                        <select value={editForm.currentStationIndex} onChange={(e) => setEditForm({ ...editForm, currentStationIndex: Number(e.target.value) })} className="w-full bg-slate-950/80 border border-white/10 rounded px-2.5 py-1.5 text-xs text-cyan-300 font-bold focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer">
                          {train.stations.map((st, sIdx) => (<option key={sIdx} value={sIdx} className="bg-slate-900 text-white font-medium">
                              {sIdx + 1}. {st.name}
                            </option>))}
                        </select>
                      </div>

                      {/* Measured Baseline delay minutes */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1.5">Schedule Delay (min)</label>
                        <input type="number" min="0" max="300" value={editForm.scheduleDelayMinutes || 0} onChange={(e) => setEditForm({ ...editForm, scheduleDelayMinutes: Number(e.target.value) })} className="w-full bg-slate-950/80 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none"/>
                      </div>

                      {/* Live mechanical running speed */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1.5">Current Speed (km/h)</label>
                        <input type="number" min="0" max="160" value={editForm.speedKmph || 0} onChange={(e) => setEditForm({ ...editForm, speedKmph: Number(e.target.value) })} className="w-full bg-slate-950/80 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none"/>
                      </div>

                      {/* Line Signal Count hold */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1.5">Signal Red Counts</label>
                        <input type="number" min="0" max="10" value={editForm.activeSignalsStopCount || 0} onChange={(e) => setEditForm({ ...editForm, activeSignalsStopCount: Number(e.target.value) })} className="w-full bg-slate-950/80 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none"/>
                      </div>

                      {/* Weather atmospheric choice */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1.5">Atmosphere Conditions</label>
                        <select value={editForm.weather} onChange={(e) => setEditForm({ ...editForm, weather: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none cursor-pointer">
                          <option value="Clear" className="bg-slate-900 text-white font-medium">Clear</option>
                          <option value="Rainy" className="bg-slate-900 text-white font-medium">Rainy</option>
                          <option value="Foggy" className="bg-slate-900 text-white font-medium">Foggy</option>
                          <option value="Stormy" className="bg-slate-900 text-white font-medium">Stormy</option>
                        </select>
                      </div>

                      {/* Line Congestion level */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1.5">Track Traffic Level</label>
                        <select value={editForm.congestion} onChange={(e) => setEditForm({ ...editForm, congestion: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none cursor-pointer">
                          <option value="Low" className="bg-slate-900 text-white font-medium">Low</option>
                          <option value="Medium" className="bg-slate-900 text-white font-medium">Medium</option>
                          <option value="High" className="bg-slate-900 text-white font-medium">High</option>
                          <option value="Severe" className="bg-slate-900 text-white font-medium">Severe</option>
                        </select>
                      </div>

                      {/* Overall Service running state */}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1.5">Running Status</label>
                        <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none font-semibold cursor-pointer">
                          <option value="Scheduled" className="bg-slate-900 text-white font-medium">Scheduled</option>
                          <option value="Running" className="bg-slate-900 text-white font-medium">Running</option>
                          <option value="Arrived" className="bg-slate-900 text-white font-medium">Arrived</option>
                          <option value="Delayed" className="bg-slate-900 text-white font-medium">Delayed</option>
                          <option value="Cancelled" className="bg-slate-900 text-white font-medium">Cancelled</option>
                        </select>
                      </div>

                      {/* Actions strip */}
                      <div className="flex items-end space-x-2">
                        <button onClick={handleSaveEdit} className="flex-1 py-2 bg-emerald-600 text-white font-bold text-xs rounded hover:bg-emerald-500 transition-colors flex items-center justify-center space-x-1 cursor-pointer">
                          <Save className="h-3.5 w-3.5"/>
                          <span>Save Changes</span>
                        </button>
                        <button onClick={() => setEditingId(null)} className="py-2 px-3 bg-white/5 border border-white/10 text-slate-300 text-xs font-semibold rounded hover:bg-white/10">
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>) : (
                /* Standard display detail rows */
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 rounded-xl mt-1 ${train.type === 'Bus' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'}`}>
                        {train.type === 'Bus' ? <Bus className="h-5 w-5"/> : <LucideTrain className="h-5 w-5"/>}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-mono font-bold text-cyan-400">Route #{train.number}</span>
                          <span className="text-[9px] bg-slate-950/60 text-slate-400 font-mono font-bold px-2 py-0.5 rounded border border-white/5 uppercase">
                            {train.type}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-white tracking-tight">{train.name}</h4>
                        <div className="text-xs text-slate-400 flex flex-wrap items-center gap-3">
                          <span className="text-cyan-400 font-bold">
                            Current Block: {train.stations[train.currentStationIndex]?.name || 'Origin'}
                          </span>
                          <span className="text-slate-700">•</span>
                          <span>{train.stations.length} stops configured</span>
                          <span className="text-slate-700">•</span>
                          <span>Weather: <strong className="text-slate-300 font-semibold">{train.weather}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 md:self-center bg-white/5 p-2 md:p-3 rounded-xl border border-white/10">
                      <div className="text-center font-mono pr-4 border-r border-white/10">
                        <div className="text-[9px] text-slate-500 uppercase tracking-wide font-sans font-bold">DELAY</div>
                        <div className={`text-xs font-bold ${train.scheduleDelayMinutes > 0 ? 'text-rose-400 font-black' : 'text-emerald-400 font-bold'}`}>
                          {train.scheduleDelayMinutes}m
                        </div>
                      </div>

                      <div className="text-center font-mono pr-4 border-r border-white/10">
                        <div className="text-[9px] text-slate-500 uppercase tracking-wide font-sans font-bold">SPEED</div>
                        <div className="text-xs font-bold text-white">
                          {train.speedKmph} <span className="text-[9px] text-slate-400 font-sans font-normal">km/h</span>
                        </div>
                      </div>

                      <div className="text-center font-mono">
                        <div className="text-[9px] text-slate-500 uppercase tracking-wide font-sans font-bold">STATUS</div>
                        <div className="text-xs font-bold text-teal-300">
                          {train.status}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-end md:self-center">
                      <button onClick={() => handleStartEdit(train)} className="py-2 px-3 bg-white/5 border border-white/10 text-slate-300 hover:text-white rounded-xl hover:bg-white/10 transition-all flex items-center space-x-1.5 text-xs font-bold cursor-pointer" id={`edit-btn-${train.id}`}>
                        <Edit2 className="h-3.5 w-3.5 text-cyan-400"/>
                        <span>Update Line</span>
                      </button>

                      <button onClick={() => onDeleteTrain(train.id)} className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 hover:border-rose-500/40 transition-colors rounded-xl cursor-pointer" id={`delete-btn-${train.id}`} title="Dismantle Route">
                        <Trash className="h-3.5 w-3.5"/>
                      </button>
                    </div>
                  </div>)}
              </div>);
        })}
        </div>
      </div>
    </div>);
}
