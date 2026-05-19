import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import { resumeConsultation } from '../api';
import { Loader2, User, ArrowRight, Stethoscope } from 'lucide-react';

const Screen2Patient = () => {
  const { state, setState } = useAppContext();
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on any new message or loading state change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state.history, state.currentQuestion, loading]);

  const handleSend = async () => {
    if (!answer.trim() || !state.threadId) return;
    setLoading(true);
    setState(prev => ({ ...prev, activeAgent: 'Supervisor' }));
    try {
      const res = await resumeConsultation(state.threadId, answer);
      
      setState(prev => ({
        ...prev,
        history: [...prev.history, { q: prev.currentQuestion, a: answer }]
      }));

      // Clear input and reset textarea height
      setAnswer('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }

      if (res.status === 'waiting_patient') {
        setState(prev => ({
          ...prev,
          currentQuestion: res.question || '',
          questionNumber: res.question_number || prev.questionNumber + 1,
          activeAgent: 'Diagnostic'
        }));
      } else if (res.status === 'waiting_physician') {
        setState(prev => ({
          ...prev,
          diagnosticSummary: res.diagnostic_summary || '',
          interimCare: res.interim_care || '',
          activeAgent: 'Physician'
        }));
        navigate('/physician');
      }
    } catch (error) {
      console.error(error);
      alert('Erreur lors de l\'envoi de la réponse.');
    } finally {
      setLoading(false);
    }
  };

  // Beautiful Academic Placeholder when no thread is active
  if (!state.threadId) {
    return (
      <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col justify-center items-center py-12 text-center animate-med-in h-[calc(100vh-140px)] min-h-[400px]">
        <div className="med-panel p-12 flex flex-col items-center gap-8 shadow-xl border border-white">
          <div className="w-20 h-20 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-[#E2A4A4] shadow-md animate-float">
            <Stethoscope size={36} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-[#2D2424] font-serif italic mb-2">Aucune Consultation Active</h3>
            <p className="text-sm text-slate-500 max-w-md leading-relaxed">
              Pour débuter une investigation clinique avec nos agents cognitifs, veuillez renseigner les premières observations depuis l'accueil de la console.
            </p>
          </div>
          <button 
            onClick={() => navigate('/')} 
            className="btn-med flex items-center gap-3 px-8 py-3.5 rounded-full"
          >
            INITIALISER UNE CONSULTATION
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full animate-med-in flex flex-col h-[calc(100vh-140px)] min-h-[400px] overflow-hidden">
      {/* Header section with Visual Convergence Progress Bar */}
      <div className="flex items-center justify-between px-8 flex-shrink-0 mb-4">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 rounded-[1.5rem] bg-rose-50 border border-rose-100 flex items-center justify-center text-[#E2A4A4] shadow-sm">
            <User size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#2D2424] font-serif italic">Dialogue Clinique</h2>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-1">Dossier : {state.threadId?.slice(0, 8)}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          {/* Convergence Bar */}
          <div className="flex flex-col gap-1.5 w-32 text-right hidden sm:flex">
            <div className="flex justify-between items-center text-[7px] font-black uppercase tracking-widest text-[#E2A4A4]">
              <span>Convergence</span>
              <span>{state.questionNumber * 20}%</span>
            </div>
            <div className="w-full h-1 bg-rose-100/30 rounded-full overflow-hidden border border-rose-200/20">
              <div 
                className="h-full bg-[#E2A4A4] transition-all duration-1000"
                style={{ width: `${state.questionNumber * 20}%` }}
              />
            </div>
          </div>
          <div className="academic-badge">
            Question {state.questionNumber} / 05
          </div>
        </div>
      </div>

      {/* Multi-Agent Live Terminal Status */}
      <div className="flex items-center justify-between px-8 py-3 mb-4 rounded-2xl bg-[#2D2424]/90 border border-slate-700/50 text-[#FAF7F5] shadow-md animate-fade-in flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E2A4A4] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#E2A4A4]"></span>
          </div>
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-[#E2A4A4]">Inférence Live :</span>
          <span className="text-[10px] font-serif italic text-slate-300">
            {state.activeAgent === 'Supervisor' && "Le Superviseur analyse et route les observations..."}
            {state.activeAgent === 'Diagnostic' && "L'Agent Diagnostic formule l'investigation clinique..."}
            {state.activeAgent === 'Physician' && "L'Agent Médecin supervise les résultats..."}
            {state.activeAgent === 'Reporter' && "L'Agent Secrétaire rédige l'archive finale..."}
            {state.activeAgent === 'Idle' && "En attente des conclusions du praticien..."}
          </span>
        </div>
        <div className="text-[8px] font-black text-rose-200 uppercase tracking-widest border border-rose-300/30 px-2 py-0.5 rounded-md bg-rose-950/20">
          Agent {state.activeAgent}
        </div>
      </div>

      {/* Main chat panel - full height and flex layout */}
      <div className="med-panel shadow-sm border border-white flex flex-col flex-1 overflow-hidden p-6 md:p-8 relative">
        {/* Chat History Area - Scrollable */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto pr-4 custom-scrollbar space-y-8 pb-4"
        >
          {/* Initial Case Message */}
          <div className="flex gap-6 flex-row-reverse animate-msg-user">
            <div className="w-8 h-8 rounded-full bg-[#4A3E3E] flex items-center justify-center text-white flex-shrink-0 mt-1 shadow-sm">
              <User size={14} />
            </div>
            <div className="bg-[#4A3E3E] text-[#FAF7F5] p-6 rounded-[1.2rem] rounded-tr-none shadow-md text-base max-w-[75%] hover-lift leading-relaxed font-medium">
              {state.patientCase}
            </div>
          </div>

          {/* History Messages */}
          {state.history.map((item, idx) => (
            <div key={idx} className="space-y-8">
              <div className="flex gap-6 animate-msg-ai">
                <div className="w-8 h-8 rounded-[0.8rem] bg-white border border-rose-100 flex items-center justify-center text-[#E2A4A4] flex-shrink-0 mt-1 shadow-sm font-black text-[9px]">AI</div>
                <div className="bg-white/80 p-6 rounded-[1.2rem] rounded-tl-none border border-white text-slate-700 text-base shadow-sm max-w-[80%] hover-lift leading-relaxed font-serif italic">
                  {item.q}
                </div>
              </div>
              <div className="flex gap-6 flex-row-reverse animate-msg-user">
                <div className="w-8 h-8 rounded-full bg-[#4A3E3E] flex items-center justify-center text-white flex-shrink-0 mt-1 shadow-sm">
                  <User size={14} />
                </div>
                <div className="bg-[#4A3E3E] text-[#FAF7F5] p-6 rounded-[1.2rem] rounded-tr-none shadow-md text-base max-w-[75%] hover-lift leading-relaxed font-medium">
                  {item.a}
                </div>
              </div>
            </div>
          ))}

          {/* Current Question */}
          {state.currentQuestion && (
            <div className="flex gap-6 animate-msg-ai">
              <div className="w-8 h-8 rounded-[0.8rem] bg-white border border-rose-100 flex items-center justify-center text-[#E2A4A4] flex-shrink-0 mt-1 shadow-sm font-black text-[9px]">AI</div>
              <div className="bg-white p-6 rounded-[1.2rem] rounded-tl-none border border-rose-100 text-[#2D2424] text-base shadow-md max-w-[80%] relative hover-lift leading-relaxed font-serif italic">
                <div className="absolute -top-3 left-6 academic-badge text-[7px] py-1">Analyse en cours</div>
                {state.currentQuestion}
              </div>
            </div>
          )}
          
          {loading && (
            <div className="flex gap-6 animate-msg-ai">
              <div className="w-8 h-8 rounded-[0.8rem] bg-white border border-rose-100 flex items-center justify-center text-[#E2A4A4] flex-shrink-0 mt-1 shadow-sm font-black text-[9px]">AI</div>
              <div className="bg-white/40 px-6 py-4 rounded-[1rem] rounded-tl-none border border-white shadow-sm flex items-center gap-2">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}
          
          {/* Scroll Target Spacer */}
          <div ref={scrollRef} />
        </div>

        {/* Input Console - Inline and Ultra-sleek */}
        <div className="mt-auto pt-4 border-t border-rose-50/50 flex-shrink-0 bg-white/90 backdrop-blur-md w-full">
          <div className="flex items-center gap-4 w-full">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                className="input-field min-h-[46px] max-h-[90px] resize-none pt-3 pb-3 px-6 text-sm font-serif italic border border-rose-100/50 bg-white rounded-2xl shadow-inner focus:ring-2 focus:ring-rose-100/30 overflow-hidden"
                placeholder="Consignez vos conclusions cliniques ici..."
                value={answer}
                rows={1}
                onChange={e => {
                  setAnswer(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${e.target.scrollHeight}px`;
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault(); // Prevent standard newline character in textarea
                    handleSend();
                  }
                }}
              />
              <div className="absolute -top-2.5 right-4 academic-badge text-[7px] opacity-60 px-2 py-0.5">Console Praticien</div>
            </div>
            
            <button 
              className="btn-med flex items-center justify-center gap-2 group/btn px-6 py-3.5 h-[46px] rounded-2xl flex-shrink-0"
              onClick={handleSend}
              disabled={!answer.trim() || loading}
            >
              {loading ? <Loader2 className="animate-spin" size={14} /> : (
                <span className="flex items-center gap-2 text-[8px] tracking-[0.2em] font-black">
                  TRANSMETTRE <ArrowRight size={10} />
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Screen2Patient;
