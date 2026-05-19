import { useAppContext } from '../context';
import { FileText, Calendar, Trash2, ArrowLeft, ChevronRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const ScreenHistory = () => {
  const { state, setState } = useAppContext();
  const navigate = useNavigate();

  const handleClear = () => {
    if (confirm('Voulez-vous vraiment effacer tout l\'historique ?')) {
      setState(prev => ({ ...prev, pastConsultations: [] }));
    }
  };

  const loadConsultation = (report: string) => {
    setState(prev => ({ ...prev, finalReport: report }));
    navigate('/report');
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col h-[calc(100vh-140px)] min-h-[400px] overflow-hidden animate-med-in">
      {/* Page Header Block */}
      <div className="flex items-center justify-between flex-shrink-0 mb-6">
        <div className="flex items-center gap-6">
          <Link to="/" className="w-11 h-11 rounded-full bg-white border border-rose-100 flex items-center justify-center text-[#2D2424] hover:bg-[#2D2424] hover:text-[#FAF7F5] transition-all duration-300 shadow-sm">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-[#2D2424] font-serif italic leading-tight">Archives Locales</h2>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-1">Registres Cliniques Certifiés</p>
          </div>
        </div>
        {state.pastConsultations.length > 0 && (
          <button 
            onClick={handleClear}
            className="academic-badge text-red-500 border-red-100 hover:bg-red-50 hover:text-red-700 transition-colors py-2 px-4 rounded-xl flex items-center gap-2"
          >
            <Trash2 size={12} />
            <span className="text-[9px] font-black uppercase tracking-widest">Vider le registre</span>
          </button>
        )}
      </div>

      {/* Content Area - Scrollable or Empty Placeholder */}
      {state.pastConsultations.length === 0 ? (
        <div className="med-panel p-16 text-center space-y-6 flex-1 flex flex-col justify-center items-center">
          <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center text-[#E2A4A4] shadow-sm border border-rose-100 animate-float">
            <FileText size={28} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#2D2424] font-serif italic mb-1.5">Registre Local Vierge</h3>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed mx-auto">
              Aucune archive clinique n'est actuellement répertoriée dans la mémoire locale de ce navigateur.
            </p>
          </div>
          <Link to="/" className="btn-med px-8 py-3 rounded-full text-[10px] font-black tracking-widest">
            INITIALISER UNE CONSULTATION
          </Link>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4 pb-6">
          {state.pastConsultations.map((c) => (
            <div 
              key={c.id} 
              className="service-card group cursor-pointer p-5 bg-white/70 hover:bg-white border border-white/60 hover:border-rose-100 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300"
              onClick={() => loadConsultation(c.report)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6 overflow-hidden">
                  <div className="w-12 h-12 rounded-[1.2rem] bg-rose-50 text-[#E2A4A4] flex items-center justify-center border border-rose-100 group-hover:bg-[#2D2424] group-hover:text-[#FAF7F5] transition-all duration-500 shadow-sm flex-shrink-0">
                    <FileText size={20} />
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="text-base font-bold text-[#2D2424] truncate max-w-md font-serif italic mb-1 group-hover:text-[#E2A4A4] transition-colors">{c.case}</h3>
                    <div className="flex items-center gap-4 text-[9px] text-slate-400 font-black uppercase tracking-widest flex-wrap">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Calendar size={10} />
                        {c.date}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-50/50 border border-rose-100/30 text-[#E2A4A4] font-black">
                        REF: {c.id}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-full border border-rose-100 flex items-center justify-center text-[#E2A4A4] group-hover:translate-x-1 group-hover:bg-rose-50 transition-all duration-300 flex-shrink-0">
                  <ChevronRight size={16} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScreenHistory;
