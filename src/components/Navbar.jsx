import 'react';
import { Train, Bus, ShieldCheck, User } from 'lucide-react';
export default function Navbar({ currentTab, setCurrentTab, selectedType, setSelectedType }) {
    return (<header className="bg-white/5 backdrop-blur-xl border-b border-white/10 text-white sticky top-0 z-50 shadow-md" id="app-navbar">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <div className="flex items-center space-x-3">
            <div className="bg-blue-500 text-white p-2.5 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 transition-transform hover:scale-105">
              <Train className="h-5 w-5"/>
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                <span>RailTrack</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">PREDICTIVE ETA DISPATCH</p>
            </div>
          </div>

          {/* Quick Filter (Trains vs Buses) */}
          <div className="hidden sm:flex items-center space-x-1 bg-white/5 p-1 rounded-xl border border-white/10">
            <button onClick={() => setSelectedType('All')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${selectedType === 'All'
            ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
            : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
              All Transit
            </button>
            <button onClick={() => setSelectedType('Train')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${selectedType === 'Train'
            ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
            : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
              <Train className="h-3.5 w-3.5"/>
              <span>Trains</span>
            </button>
            <button onClick={() => setSelectedType('Bus')} className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer ${selectedType === 'Bus'
            ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
            : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
              <Bus className="h-3.5 w-3.5"/>
              <span>Buses (Upgraded)</span>
            </button>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-2">
            <button onClick={() => setCurrentTab('user')} className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl flex items-center space-x-2 transition-all cursor-pointer border ${currentTab === 'user'
            ? 'bg-white/10 border-white/20 text-white shadow-md shadow-black/20'
            : 'bg-transparent border-transparent text-slate-400 hover:bg-white/5 hover:text-white'}`} id="nav-user-tab">
              <User className="h-4 w-4"/>
              <span className="hidden sm:inline">User Dashboard</span>
            </button>
            <button onClick={() => setCurrentTab('admin')} className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl flex items-center space-x-2 transition-all cursor-pointer border ${currentTab === 'admin'
            ? 'bg-white/10 border-white/20 text-white shadow-md shadow-black/20'
            : 'bg-transparent border-transparent text-slate-400 hover:bg-white/5 hover:text-white'}`} id="nav-admin-tab">
              <ShieldCheck className="h-4 w-4"/>
              <span className="hidden sm:inline">Admin Panel</span>
            </button>
          </div>
        </div>

        {/* Small screen Transit Type Filter banner */}
        <div className="sm:hidden flex justify-around border-t border-white/10 py-2.5">
          <button onClick={() => setSelectedType('All')} className={`text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${selectedType === 'All' ? 'bg-blue-500 text-white font-bold' : 'text-slate-400'}`}>
            All Transit
          </button>
          <button onClick={() => setSelectedType('Train')} className={`text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-colors cursor-pointer ${selectedType === 'Train' ? 'bg-blue-500 text-white font-bold' : 'text-slate-400'}`}>
            <Train className="h-3.5 w-3.5"/>
            <span>Trains</span>
          </button>
          <button onClick={() => setSelectedType('Bus')} className={`text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-colors cursor-pointer ${selectedType === 'Bus' ? 'bg-blue-500 text-white font-bold' : 'text-slate-400'}`}>
            <Bus className="h-3.5 w-3.5"/>
            <span>Buses</span>
          </button>
        </div>
      </div>
    </header>);
}
