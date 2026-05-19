import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context';
import Screen1Start from './screens/Screen1Start';
import Screen2Patient from './screens/Screen2Patient';
import Screen3Physician from './screens/Screen3Physician';
import Screen4Report from './screens/Screen4Report';
import ScreenHistory from './screens/ScreenHistory';
import { 
  LayoutDashboard, 
  History, 
  Activity, 
  Cpu, 
  ShieldCheck, 
  FileText, 
  Stethoscope, 
  MessageSquare, 
  PlusCircle, 
  Server, 
  Database, 
  Menu, 
  X, 
  CheckCircle,
  Clock
} from 'lucide-react';

// Sub-component: Progression Timeline Bar
const ProgressionTimeline = () => {
  const { state } = useAppContext();
  const location = useLocation();
  const path = location.pathname;

  // Determine current active step (1-4)
  let activeStep = 1;
  if (path === '/patient' || (state.threadId && !state.diagnosticSummary)) {
    activeStep = 2;
  } else if (path === '/physician' || (state.diagnosticSummary && !state.finalReport)) {
    activeStep = 3;
  } else if (path === '/report' || state.finalReport) {
    activeStep = 4;
  } else if (path === '/history') {
    activeStep = 0; // History doesn't belong to the active workflow timeline
  }

  const steps = [
    { number: 1, label: 'Anamnèse', desc: 'Symptômes' },
    { number: 2, label: 'Investigation', desc: 'Dialogue IA' },
    { number: 3, label: 'Revue Clinique', desc: 'Avis Médecin' },
    { number: 4, label: 'Registre Certifié', desc: 'Rapport' },
  ];

  if (activeStep === 0) {
    return (
      <div className="flex items-center justify-between bg-white/60 backdrop-blur-xl border border-white/80 px-8 py-4 rounded-[1.5rem] shadow-sm mb-6 animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-[#E2A4A4] border border-rose-100">
            <History size={16} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#2D2424] font-serif italic">Archives Locales</h4>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Visualisation des registres archivés</p>
          </div>
        </div>
        <div className="academic-badge text-[8px]">Mode Consultation Historique</div>
      </div>
    );
  }

  return (
    <div className="bg-white/60 backdrop-blur-xl border border-white/80 px-8 py-4 rounded-[1.5rem] shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
      {/* Steps Container */}
      <div className="flex items-center w-full max-w-3xl justify-between relative">
        {/* Connecting Lines */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-rose-100/50 -z-10 hidden sm:block" />
        <div 
          className="absolute top-4 left-4 h-0.5 bg-gradient-to-r from-[#E2A4A4] to-rose-300 -z-10 transition-all duration-1000 hidden sm:block"
          style={{ width: `${((activeStep - 1) / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step) => {
          const isCompleted = activeStep > step.number;
          const isActive = activeStep === step.number;
          
          return (
            <div key={step.number} className="flex flex-col items-center text-center relative z-10 flex-1">
              <div 
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-700 border-2 ${
                  isCompleted 
                    ? 'bg-[#2D2424] border-[#2D2424] text-white shadow-md' 
                    : isActive 
                    ? 'bg-white border-[#E2A4A4] text-[#E2A4A4] shadow-[0_0_15px_rgba(226,164,164,0.4)] scale-110' 
                    : 'bg-white border-rose-100/60 text-slate-300'
                }`}
              >
                {isCompleted ? <CheckCircle size={14} className="stroke-[3]" /> : step.number}
              </div>
              <span className={`text-[9px] font-black uppercase tracking-wider mt-1.5 ${isActive ? 'text-[#2D2424] scale-105' : isCompleted ? 'text-slate-500' : 'text-slate-400'}`}>
                {step.label}
              </span>
              <span className="text-[7px] text-slate-400/80 font-serif italic hidden md:block">
                {step.desc}
              </span>
            </div>
          );
        })}
      </div>

      {/* active context summary */}
      <div className="flex-shrink-0 flex items-center gap-3 bg-rose-50/30 border border-rose-100/40 rounded-2xl px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest self-stretch justify-center md:self-auto">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <span>Rôle : Praticien-Superviseur</span>
      </div>
    </div>
  );
};

// Sub-component: Side Navigation Bar (Cockpit Panel)
const Sidebar = ({ onClose }: { onClose?: () => void }) => {
  const { state, setState } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();

  const handleReset = () => {
    setState(prev => ({
      ...prev,
      threadId: null,
      patientCase: '',
      questionNumber: 0,
      currentQuestion: '',
      diagnosticSummary: '',
      interimCare: '',
      finalReport: '',
      history: [],
      activeAgent: 'Idle',
    }));
    navigate('/');
    if (onClose) onClose();
  };

  const navItems = [
    { 
      path: '/', 
      label: 'Nouvelle Consultation', 
      icon: PlusCircle, 
      enabled: true, 
      action: handleReset,
      desc: 'Réinitialiser & Commencer' 
    },
    { 
      path: '/patient', 
      label: 'Dialogue Patient', 
      icon: MessageSquare, 
      enabled: !!state.threadId, 
      desc: 'Investigation interactive' 
    },
    { 
      path: '/physician', 
      label: 'Validation Clinique', 
      icon: ShieldCheck, 
      enabled: !!state.diagnosticSummary, 
      desc: 'Expertise & Correction' 
    },
    { 
      path: '/report', 
      label: 'Registre Certifié', 
      icon: FileText, 
      enabled: !!state.finalReport, 
      desc: 'Rapport médical final' 
    },
    { 
      path: '/history', 
      label: 'Archives Locales', 
      icon: History, 
      enabled: true, 
      desc: 'Historique des dossiers' 
    },
  ];

  const agents = [
    { id: 'Supervisor', icon: LayoutDashboard, label: 'Superviseur' },
    { id: 'Diagnostic', icon: Cpu, label: 'Diagnostic' },
    { id: 'Physician', icon: ShieldCheck, label: 'Médecin' },
    { id: 'Reporter', icon: FileText, label: 'Secrétaire' },
  ];

  return (
    <aside className="w-full h-full bg-[#2D2424] text-[#FAF7F5] p-6 flex flex-col justify-between overflow-y-auto custom-scrollbar border-r border-[#4A3E3E] shadow-2xl relative">
      {/* Decorative Subtle Line Pattern */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-200 via-[#E2A4A4] to-rose-200" />
      
      <div>
        {/* Logo and Brand */}
        <div className="mb-10 mt-4 flex items-center justify-between">
          <Link to="/" onClick={handleReset} className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-[1rem] bg-[#FAF7F5] flex items-center justify-center text-[#2D2424] shadow-md group-hover:scale-105 transition-all duration-500">
              <Stethoscope size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight font-serif italic text-[#FAF7F5]">
                Smart<span className="text-[#E2A4A4]">Medica</span>
              </h1>
              <span className="text-[7px] font-black uppercase tracking-[0.4em] text-rose-200/50 block">COCKPIT MULTI-AGENTS</span>
            </div>
          </Link>
          
          {onClose && (
            <button onClick={onClose} className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-300">
              <X size={18} />
            </button>
          )}
        </div>

        {/* Current Active Session Info Card */}
        {state.threadId && (
          <div className="mb-8 p-4 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#E2A4A4]/5 rounded-full -mr-6 -mt-6" />
            <div className="flex items-center gap-2.5 text-[8px] font-black text-[#E2A4A4] uppercase tracking-widest mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Session en cours
            </div>
            <p className="text-xs font-mono font-bold text-slate-200 truncate">{state.threadId.toUpperCase()}</p>
            <p className="text-[9px] font-serif italic text-slate-400 mt-1 line-clamp-1">« {state.patientCase} »</p>
          </div>
        )}

        {/* Navigation Section */}
        <div className="space-y-6">
          <div>
            <h4 className="text-[8px] font-black uppercase tracking-[0.3em] text-[#E2A4A4] mb-3 opacity-60 px-2">Navigation Clinique</h4>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                const isClickable = item.enabled;
                const Icon = item.icon;

                const linkClass = `w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-500 relative group/nav ${
                  isActive 
                    ? 'bg-[#FAF7F5] text-[#2D2424] shadow-md font-bold' 
                    : isClickable 
                    ? 'hover:bg-white/5 text-slate-300 hover:text-white' 
                    : 'opacity-30 cursor-not-allowed text-slate-500'
                }`;

                const content = (
                  <>
                    <div className={`p-2 rounded-xl transition-colors duration-500 ${
                      isActive 
                        ? 'bg-[#2D2424]/5 text-[#2D2424]' 
                        : 'bg-white/5 text-slate-400 group-hover/nav:text-[#FAF7F5]'
                    }`}>
                      <Icon size={16} />
                    </div>
                    <div className="text-left">
                      <p className="text-[11px] font-black uppercase tracking-wider">{item.label}</p>
                      <p className={`text-[7px] hidden sm:block ${isActive ? 'text-slate-500' : 'text-slate-400/70 font-serif italic'}`}>{item.desc}</p>
                    </div>
                    {isActive && (
                      <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-[#E2A4A4]" />
                    )}
                  </>
                );

                if (!isClickable) {
                  return (
                    <div key={item.label} className={linkClass}>
                      {content}
                    </div>
                  );
                }

                if (item.action) {
                  return (
                    <button key={item.label} onClick={item.action} className={linkClass}>
                      {content}
                    </button>
                  );
                }

                return (
                  <Link key={item.label} to={item.path} onClick={onClose} className={linkClass}>
                    {content}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Live Cognitive Agents Dashboard */}
          <div>
            <div className="flex items-center justify-between mb-3 px-2">
              <h4 className="text-[8px] font-black uppercase tracking-[0.3em] text-[#E2A4A4] opacity-60">Supervision Cognitive</h4>
              <span className="text-[7px] font-black text-rose-200/50 tracking-wider">LIVE</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              {agents.map((a) => {
                const isActive = state.activeAgent === a.id;
                return (
                  <div 
                    key={a.id} 
                    className={`p-3 rounded-2xl transition-all duration-700 border ${
                      isActive 
                        ? 'bg-gradient-to-br from-[#E2A4A4]/20 to-[#FAF7F5]/5 border-[#E2A4A4]/30 shadow-md shadow-rose-950/20' 
                        : 'bg-white/[0.02] border-white/[0.05]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-1.5 rounded-lg ${isActive ? 'bg-[#E2A4A4] text-[#2D2424]' : 'bg-white/5 text-slate-400'}`}>
                        <a.icon size={12} />
                      </div>
                      <span className="relative flex h-1.5 w-1.5">
                        <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isActive ? 'animate-ping bg-emerald-400' : 'bg-slate-600'}`}></span>
                        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isActive ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
                      </span>
                    </div>
                    <p className={`text-[9px] font-black uppercase tracking-wider ${isActive ? 'text-white' : 'text-slate-400'}`}>{a.label}</p>
                    <p className="text-[6px] text-slate-500 font-mono tracking-widest mt-0.5">{isActive ? 'EN ACTION' : 'EN VEILLE'}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer and Telemetry */}
      <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[7px] font-black uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-1"><Server size={8} /> FastAPI Port 8000</span>
            <span className="text-emerald-400 font-bold">ONLINE</span>
          </div>
          <div className="flex items-center justify-between text-[7px] font-black uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-1"><Database size={8} /> MCP Server 8001</span>
            <span className="text-emerald-400 font-bold">ONLINE</span>
          </div>
        </div>

        <div className="h-px bg-white/5 w-full" />
        
        <div className="text-center">
          <p className="text-[7px] text-slate-500 leading-relaxed font-black uppercase tracking-[0.2em]">
            SmartMedica Clinique • V1.1.0
          </p>
          <p className="text-[6px] text-rose-200/30 mt-1 uppercase tracking-widest font-mono">
            Protocole HITL Activé
          </p>
        </div>
      </div>
    </aside>
  );
};

function AppContent() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full text-slate-700 flex flex-col md:flex-row font-sans relative selection:bg-rose-200/50 overflow-hidden bg-[#FAF7F5]">
      
      {/* Soft Academic Background Orbs (underneath everything) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
         <div className="absolute top-[-10%] right-[-5%] w-[60%] h-[60%] bg-rose-100/25 rounded-full blur-[120px] animate-orb" />
         <div className="absolute bottom-[5%] left-[-10%] w-[50%] h-[50%] bg-orange-50/15 rounded-full blur-[100px] animate-orb delay-3" style={{ animationDirection: 'reverse' }} />
         <div className="absolute top-[40%] left-[25%] w-[30%] h-[30%] bg-rose-50/15 rounded-full blur-[80px] animate-float" />
      </div>

      {/* MOBILE HEADER BAR */}
      <header className="md:hidden w-full bg-[#2D2424] text-[#FAF7F5] px-6 py-4 flex items-center justify-between shadow-md z-40 relative flex-shrink-0">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#FAF7F5] flex items-center justify-center text-[#2D2424]">
            <Stethoscope size={16} className="stroke-[2.5]" />
          </div>
          <span className="text-lg font-black font-serif italic tracking-tight text-[#FAF7F5]">
            Smart<span className="text-[#E2A4A4]">Medica</span>
          </span>
        </Link>
        
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-slate-300"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* MOBILE DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="w-80 h-full relative z-10 animate-fade-in">
            <Sidebar onClose={() => setIsMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* DESKTOP SIDEBAR BAR */}
      <div className="hidden md:block w-72 lg:w-80 h-screen flex-shrink-0 z-30">
        <Sidebar />
      </div>

      {/* MAIN COCKPIT VIEWPORT */}
      <div className="flex-1 h-screen flex flex-col overflow-hidden relative z-10 px-4 md:px-8 py-6">
        {/* Timeline Progression Header Bar */}
        <div className="flex-shrink-0">
          <ProgressionTimeline />
        </div>

        {/* Content Box */}
        <main className="flex-1 overflow-y-auto custom-scrollbar pr-1 pb-4 flex flex-col">
          <Routes>
            <Route path="/" element={<Screen1Start />} />
            <Route path="/patient" element={<Screen2Patient />} />
            <Route path="/physician" element={<Screen3Physician />} />
            <Route path="/report" element={<Screen4Report />} />
            <Route path="/history" element={<ScreenHistory />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
