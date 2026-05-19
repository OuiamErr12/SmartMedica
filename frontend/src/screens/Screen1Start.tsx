import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import { startConsultation } from '../api';
import { Loader2, Sparkles, Activity, Cpu, ShieldCheck, FileText } from 'lucide-react';

const Screen1Start = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { setState } = useAppContext();
  const navigate = useNavigate();

  const services = [
    { title: "Diagnostic Précis", desc: "Analyse approfondie des symptômes par nos agents experts." },
    { title: "Avis Médical", desc: "Validation systématique par un praticien pour votre sécurité." },
    { title: "Rapport Structuré", desc: "Génération de rapports complets prêts pour votre dossier." },
    { title: "Suivi Intelligent", desc: "Historique et évolution de vos consultations en temps réel." }
  ];

  const handleStart = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setState(prev => ({ ...prev, activeAgent: 'Supervisor' }));
    try {
      const res = await startConsultation(input);
      setState(prev => ({
        ...prev,
        threadId: res.thread_id,
        patientCase: input,
        currentQuestion: res.question || '',
        questionNumber: res.question_number || 1,
        activeAgent: 'Diagnostic',
        history: []
      }));
      navigate('/patient');
    } catch (error) {
      console.error(error);
      alert('Erreur lors du démarrage de la consultation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-24 pb-24 h-full px-4 pt-12">
      {/* Search/Start Section */}
      <section className="flex flex-col items-center text-center">
        <div className="w-full max-w-5xl animate-med-in">
           <div className="med-panel shadow-sm border border-white relative group">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-50 via-rose-100 to-rose-50" />
              
              <div className="flex flex-col gap-5 items-center">
                <div className="w-full text-left max-w-3xl mx-auto">
                  <div className="flex items-center gap-4 mb-3 ml-2">
                    <div className="academic-badge">Protocole d'Investigation</div>
                  </div>
                  <textarea
                    className="input-field min-h-[90px] text-sm leading-relaxed italic font-serif pt-3 pb-3 px-6"
                    placeholder="Veuillez consigner vos observations cliniques avec précision..."
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleStart();
                      }
                    }}
                  />
                </div>
                <button 
                  className="btn-med relative overflow-hidden"
                  onClick={handleStart}
                  disabled={!input.trim() || loading}
                >
                  {loading ? <Loader2 className="animate-spin" size={18} /> : (
                    <span className="relative z-10 flex items-center gap-4">
                      INITIER L'ANALYSE <Sparkles size={14} />
                    </span>
                  )}
                </button>
              </div>

               <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-[8px] font-black uppercase tracking-[0.4em] text-slate-400 opacity-60">
                 <span className="flex items-center gap-2">
                   <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                   Serveur MCP Connecté (8001)
                 </span>
                 <span>•</span>
                 <span>Certification Académique de Confidentialité</span>
               </div>
           </div>
        </div>
      </section>

      {/* Pathway Section */}
      <section className="animate-med-in delay-2 max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <div className="academic-badge mb-4">Méthodologie</div>
          <h3 className="text-3xl font-bold text-[#2D2424] tracking-[0.02em] font-serif italic">Processus de Consultation</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {[
            { step: "01", title: "Anamnèse", desc: "Recueil formel des antécédents médicaux." },
            { step: "02", title: "Diagnostic", desc: "Traitement par agents cognitifs spécialisés." },
            { step: "03", title: "Validation", desc: "Contrôle de conformité par un praticien." },
            { step: "04", title: "Rapport", desc: "Édition du registre clinique finalisé." }
          ].map((s, i) => (
            <div key={i} className="service-card group border border-rose-50/50 p-10 hover:border-rose-200">
              <div className="text-[9px] font-black text-[#E2A4A4] mb-6 tracking-[0.5em]">{s.step}</div>
              <h4 className="text-lg font-bold text-[#2D2424] mb-3 font-serif italic">{s.title}</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium uppercase tracking-wider">{s.desc}</p>
              <div className="mt-8 w-6 h-px bg-rose-100 group-hover:w-full transition-all duration-1000" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Screen1Start;
