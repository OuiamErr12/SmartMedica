import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import { resumeConsultation } from '../api';
import { Stethoscope, Loader2, CheckCircle2, ClipboardCheck } from 'lucide-react';

const Screen3Physician = () => {
  const { state, setState } = useAppContext();
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleValidate = async () => {
    if (!review.trim() || !state.threadId) return;
    setLoading(true);
    setState(prev => ({ ...prev, activeAgent: 'Supervisor' }));
    try {
      const res = await resumeConsultation(state.threadId, review);
      if (res.status === 'completed') {
        setState(prev => ({ 
          ...prev, 
          finalReport: res.final_report || '',
          activeAgent: 'Reporter'
        }));
        navigate('/report');
      }
    } catch (error) {
      console.error(error);
      alert('Erreur lors de la validation du médecin.');
    } finally {
      setLoading(false);
    }
  };

  // Beautiful Academic Placeholder when no diagnostic summary is available
  if (!state.diagnosticSummary) {
    return (
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col justify-center items-center py-12 text-center animate-med-in h-[calc(100vh-140px)] min-h-[400px]">
        <div className="med-panel p-12 flex flex-col items-center gap-8 shadow-xl border border-white">
          <div className="w-20 h-20 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-[#E2A4A4] shadow-md animate-float">
            <Stethoscope size={36} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-[#2D2424] font-serif italic mb-2">Aucune Synthèse à Valider</h3>
            <p className="text-sm text-slate-500 max-w-md leading-relaxed">
              La revue médicale nécessite qu'un diagnostic préliminaire soit établi par notre agent d'investigation clinique. Veuillez d'abord initier une consultation et terminer le dialogue clinique.
            </p>
          </div>
          <button 
            onClick={() => navigate(state.threadId ? '/patient' : '/')} 
            className="btn-med flex items-center gap-3 px-8 py-3.5 rounded-full"
          >
            {state.threadId ? "ACCÉDER AU DIALOGUE CLINIQUE" : "INITIALISER UNE CONSULTATION"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full flex-1 flex flex-col h-[calc(100vh-140px)] min-h-[400px] overflow-hidden animate-med-in">
      {/* Page Header */}
      <div className="flex items-center justify-between px-8 flex-shrink-0 mb-4">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 rounded-[1.5rem] bg-rose-50 text-[#E2A4A4] flex items-center justify-center shadow-sm border border-rose-100 animate-float">
            <Stethoscope size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#2D2424] leading-tight font-serif italic">Expertise Médicale</h2>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-1">Supervision du Praticien</p>
          </div>
        </div>
        <div className="card-dot" />
      </div>

      {/* Main Two-Column Structure - locked to height */}
      <div className="grid md:grid-cols-12 gap-6 flex-1 overflow-hidden px-2 mb-4">
        {/* Left Column: Differential Summary */}
        <div className="md:col-span-7 flex flex-col overflow-hidden h-full">
          <div className="med-panel p-8 flex flex-col flex-1 overflow-hidden shadow-xl relative h-full">
            <div className="flex items-center gap-3 mb-6 text-[#E2A4A4] flex-shrink-0">
              <ClipboardCheck size={18} />
              <h3 className="font-black uppercase tracking-[0.3em] text-[9px] text-slate-500">Synthèse Différentielle IA</h3>
            </div>
            
            {/* Scrollable Summary Box */}
            <div className="bg-white/50 p-6 rounded-2xl border border-white text-slate-700 text-sm leading-relaxed flex-1 overflow-y-auto custom-scrollbar font-serif italic shadow-inner">
              {state.diagnosticSummary}
            </div>
          </div>
        </div>

        {/* Right Column: Validation & Observations Input */}
        <div className="md:col-span-5 flex flex-col overflow-hidden h-full">
          <div className="med-panel p-8 flex flex-col h-full shadow-xl relative justify-between">
            {/* Header Block */}
            <div className="mb-4 flex-shrink-0">
              <h3 className="font-bold text-[#2D2424] text-lg mb-1 font-serif">Validation Clinique</h3>
              <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                Veuillez certifier les conclusions cliniques ou apporter vos observations pour le rapport final.
              </p>
            </div>
            
            {/* Form & Actions Block */}
            <div className="flex-1 flex flex-col justify-between gap-4 overflow-hidden">
              {/* Structured Observation Input Frame */}
              <div className="flex-1 flex flex-col overflow-hidden group">
                <label className="text-[9px] font-black text-[#E2A4A4] uppercase tracking-widest mb-1.5 block">
                  Observations Praticien
                </label>
                <textarea
                  className="input-field flex-1 min-h-[140px] max-h-[220px] resize-none pt-4 pb-4 px-5 text-sm font-serif italic border border-rose-100 bg-white rounded-2xl shadow-inner focus:ring-2 focus:ring-rose-100/30 overflow-y-auto"
                  placeholder="Saisissez vos observations cliniques ici..."
                  value={review}
                  onChange={e => setReview(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleValidate();
                    }
                  }}
                />
              </div>

              {/* Action Button - Locked at bottom, always visible */}
              <button 
                className="btn-med w-full flex items-center justify-center gap-4 text-[10px] py-4 rounded-2xl flex-shrink-0 shadow-lg hover:shadow-rose-100/50 mt-2"
                onClick={handleValidate}
                disabled={!review.trim() || loading}
              >
                {loading ? <Loader2 className="animate-spin" size={16} /> : (
                  <>
                    <span className="font-black tracking-[0.2em] uppercase">Signer le Rapport</span>
                    <CheckCircle2 size={16} className="text-rose-200" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Screen3Physician;
