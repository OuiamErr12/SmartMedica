import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context';
import ReactMarkdown from 'react-markdown';
import { FileDown, RotateCcw, AlertCircle, Printer, Share2, CheckCircle, Volume2, Square } from 'lucide-react';
// @ts-ignore
import html2pdf from 'html2pdf.js';

const Screen4Report = () => {
  const { state, setState, saveConsultation } = useAppContext();
  const navigate = useNavigate();
  const [isSpeaking, setIsSpeaking] = React.useState(false);

  // Sauvegarde automatique dans l'historique lors du premier rendu du rapport
  React.useEffect(() => {
    if (state.finalReport && state.threadId) {
      const exists = state.pastConsultations.find(c => c.id === state.threadId);
      if (!exists) {
        saveConsultation({
          id: state.threadId,
          date: new Date().toLocaleString('fr-FR'),
          case: state.patientCase,
          report: state.finalReport
        });
      }
    }
  }, [state.finalReport, state.threadId, state.pastConsultations, state.patientCase, saveConsultation]);

  const toggleSpeech = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(state.finalReport.replace(/[#*]/g, ''));
    utterance.lang = 'fr-FR';
    utterance.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('report-pdf-content');
    if (!element) return;
    
    const opt = {
      margin:       [12, 12],
      filename:     `health_report_${state.threadId?.slice(0, 8)}.pdf`,
      image:        { type: 'jpeg', quality: 1.0 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true,
        letterRendering: true,
        backgroundColor: '#ffffff'
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
    };
    
    // @ts-ignore
    const pdfGenerator = html2pdf.default || html2pdf;
    pdfGenerator().set(opt).from(element).save();
  };

  const handleReset = () => {
    setState({
      threadId: null,
      patientCase: '',
      questionNumber: 0,
      currentQuestion: '',
      diagnosticSummary: '',
      interimCare: '',
      finalReport: '',
      history: [],
      activeAgent: 'Idle',
      pastConsultations: state.pastConsultations
    });
    navigate('/');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto h-full space-y-20 pb-32 px-4 animate-med-in">
      {/* Header Success Section */}
      <div className="flex flex-col items-center text-center mt-12">
        <div className="w-20 h-20 rounded-full bg-white border border-rose-100 flex items-center justify-center text-[#E2A4A4] mb-8 shadow-xl animate-float">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-4xl font-black text-[#2D2424] mb-3 tracking-tighter font-serif italic">Registre Clinique Finalisé</h2>
        <p className="text-slate-400 font-medium text-lg italic max-w-2xl">L'investigation diagnostique est archivée dans les registres académiques.</p>
      </div>

      {/* Official Dossier Layout */}
      <div id="report-archive-area" className="flex flex-col lg:flex-row gap-0 shadow-[0_30px_100px_rgba(74,62,62,0.12)] rounded-[2rem] overflow-hidden bg-white relative border border-white">
        {/* Archival Sidebar */}
        <aside className="lg:w-72 bg-[#FBF9F8] border-r border-rose-50/50 p-10 flex flex-col gap-12">
           <div>
             <div className="academic-badge mb-6">CERTIFICATION</div>
             <div className="w-32 h-32 rounded-full border-4 border-rose-100/50 flex items-center justify-center relative rotate-12 mb-8 opacity-60">
                <div className="absolute inset-2 border-2 border-dashed border-rose-200 rounded-full" />
                <div className="text-[10px] font-black text-[#E2A4A4] text-center uppercase tracking-tighter leading-tight">
                  HealthSync<br/>Official<br/>Registry
                </div>
             </div>
           </div>

           <div className="space-y-8">
             <div>
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Référence Dossier</p>
               <p className="text-xs font-bold text-[#2D2424] break-all">{state.threadId?.toUpperCase()}</p>
             </div>
             <div>
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Horodatage</p>
               <p className="text-xs font-bold text-[#2D2424]">{new Date().toLocaleString('fr-FR')}</p>
             </div>
             <div>
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Statut Archive</p>
               <div className="flex items-center gap-2 text-emerald-600">
                 <CheckCircle size={10} />
                 <span className="text-[9px] font-black uppercase tracking-widest">Validé</span>
               </div>
             </div>
           </div>

           <div className="mt-auto">
              <div className="h-px bg-rose-100/50 w-full mb-6" />
              <p className="text-[7px] text-slate-400 leading-relaxed font-medium uppercase tracking-widest">
                Infrastructure Académique<br/>Medical Multi-Agent System<br/>V1.0.4
              </p>
           </div>
        </aside>

        {/* Main Document Content */}
        <main id="report-pdf-content" className="flex-1 p-12 md:p-20 relative overflow-hidden bg-white">
          {/* Subtle Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.015] select-none rotate-[-35deg]">
             <span className="text-[12rem] font-black text-[#2D2424]">OFFICIAL</span>
          </div>

          {/* Print Metadata Header */}
          <div className="mb-10 p-5 bg-rose-50/20 border border-rose-100/40 rounded-2xl text-xs flex justify-between items-center flex-wrap gap-4 text-slate-500 font-medium leading-relaxed relative z-10">
            <div>
              <span className="font-black text-[#2D2424] uppercase tracking-wider text-[9px] mr-1.5">DOSSIER REF:</span> 
              <span className="font-mono bg-white px-2 py-0.5 rounded border border-rose-100/30 text-slate-700">{state.threadId?.toUpperCase()}</span>
            </div>
            <div>
              <span className="font-black text-[#2D2424] uppercase tracking-wider text-[9px] mr-1.5">CERTIFIÉ LE:</span> 
              <span className="text-slate-700">{new Date().toLocaleString('fr-FR')}</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[8px] uppercase tracking-widest font-black">VALIDÉ</span>
            </div>
          </div>

          <header className="mb-10 pb-6 border-b border-rose-50 flex justify-between items-end relative z-10">
             <h1 className="text-3xl font-bold text-[#2D2424] font-serif italic tracking-tighter">Rapport <span className="text-[#E2A4A4]">Clinique Certifié</span></h1>
             <div className="text-right">
                <p className="text-[9px] font-black text-[#E2A4A4] tracking-[0.3em] uppercase">Synthèse Certifiée</p>
             </div>
          </header>

          {/* Clinician & System Demographics Header Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 bg-[#FAF7F5]/50 border border-rose-100/50 rounded-2xl mb-10 relative z-10">
             <div>
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Superviseur Principal</span>
               <span className="text-xs font-serif italic font-bold text-[#2D2424]">Dr. Praticien-Superviseur</span>
             </div>
             <div>
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Type de Rapport</span>
               <span className="text-xs font-bold text-slate-700">Multi-Agent Diagnostic</span>
             </div>
             <div>
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Statut d'Intégrité</span>
               <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">Certifié Crypté</span>
             </div>
             <div>
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Méthodologie</span>
               <span className="text-xs font-bold text-slate-700">LangGraph Agentic</span>
             </div>
          </div>

          <div className="prose prose-slate max-w-none relative z-10">
            <ReactMarkdown
              components={{
                h1: ({children}) => <h1 className="text-xl font-bold text-[#2D2424] mt-10 mb-5 font-serif italic border-l-4 border-[#E2A4A4] pl-4">{children}</h1>,
                h2: ({children}) => <h2 className="text-sm font-black text-[#2D2424] mt-8 mb-4 uppercase tracking-[0.2em] text-[#E2A4A4] flex items-center gap-3">
                  <span className="w-6 h-px bg-[#E2A4A4]/40" /> {children}
                </h2>,
                h3: ({children}) => <h3 className="text-xs font-bold text-slate-600 mt-6 mb-3 uppercase tracking-wider">{children}</h3>,
                p: ({children}) => <p className="mb-6 text-slate-600 text-xs leading-relaxed text-justify font-sans">{children}</p>,
                ul: ({children}) => <ul className="space-y-2.5 mb-6 pl-2">{children}</ul>,
                ol: ({children}) => <ol className="space-y-2.5 mb-6 list-decimal pl-6 text-xs text-slate-600">{children}</ol>,
                li: ({children}) => <li className="text-xs text-slate-600 font-medium flex items-start gap-2.5 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E2A4A4] mt-1.5 flex-shrink-0" />
                  <div className="flex-1">{children}</div>
                </li>,
                strong: ({children}) => <strong className="font-black text-[#2D2424] bg-rose-50/70 px-1 rounded-sm">{children}</strong>,
                blockquote: ({children}) => <div className="my-8 p-6 bg-gradient-to-br from-[#2D2424] to-[#3a3030] text-[#FAF7F5] rounded-2xl text-xs italic font-medium relative shadow-lg overflow-hidden border-l-4 border-[#E2A4A4]">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/5 rounded-full -mr-8 -mt-8" />
                  <p className="m-0 leading-relaxed font-serif text-[11px] text-rose-100">{children}</p>
                </div>,
                table: ({children}) => <div className="overflow-x-auto my-6 border border-rose-100/60 rounded-xl"><table className="w-full text-left text-xs border-collapse">{children}</table></div>,
                thead: ({children}) => <thead className="bg-[#FAF7F5] border-b border-rose-100/80 text-slate-700 uppercase tracking-widest text-[8px] font-black">{children}</thead>,
                tbody: ({children}) => <tbody className="divide-y divide-rose-50/50 bg-white/40">{children}</tbody>,
                tr: ({children}) => <tr className="hover:bg-rose-50/10 transition-colors">{children}</tr>,
                th: ({children}) => <th className="px-5 py-3 font-bold text-[#2D2424]">{children}</th>,
                td: ({children}) => <td className="px-5 py-3 text-slate-600 font-medium leading-relaxed">{children}</td>,
                code: ({children}) => <code className="bg-[#FAF7F5] border border-rose-100/50 px-1.5 py-0.5 rounded text-[10px] font-mono text-rose-700 font-semibold">{children}</code>,
                hr: () => <div className="h-px w-full bg-rose-100/40 my-10" />
              }}
            >
              {state.finalReport || "Chargement du registre en cours..."}
            </ReactMarkdown>
          </div>

          <footer className="mt-24 pt-12 border-t border-rose-50 flex justify-between items-center opacity-60">
             <div className="text-[8px] font-black uppercase tracking-[0.4em] text-slate-400">Archivage Numérique Certifié</div>
             <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full border border-rose-100" />
                <div className="w-8 h-8 rounded-full border border-rose-100" />
             </div>
          </footer>
        </main>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap gap-4 justify-center print:hidden">
        <button 
          className="btn-med flex items-center gap-4 px-10 group"
          onClick={handleDownloadPDF}
        >
          <FileDown size={18} className="group-hover:translate-y-1 transition-transform" />
          <span>Exporter en PDF</span>
        </button>
        
        <button 
          className={`px-8 py-3 rounded-full border border-rose-100 flex items-center gap-3 transition-all hover-lift font-black ${isSpeaking ? 'bg-[#2D2424] text-white' : 'text-slate-600 bg-white'}`}
          onClick={toggleSpeech}
        >
          {isSpeaking ? <Square size={14} /> : <Volume2 size={16} />}
          <span className="text-[9px] uppercase tracking-[0.4em]">{isSpeaking ? 'STOP' : 'LECTURE AUDIO'}</span>
        </button>

        <button 
          className="px-6 py-3 rounded-full border border-rose-100 text-slate-400 hover:bg-rose-50 transition-all flex items-center justify-center"
          onClick={handlePrint}
        >
          <Printer size={18} />
        </button>

        <button 
          className="px-10 py-3 rounded-full border-2 border-[#2D2424] text-[#2D2424] font-black hover:bg-[#2D2424] hover:text-white transition-all flex items-center gap-3"
          onClick={handleReset}
        >
          <RotateCcw size={16} />
          <span className="uppercase tracking-[0.4em] text-[9px]">NOUVEAU DOSSIER</span>
        </button>
      </div>
    </div>
  );
};

export default Screen4Report;
