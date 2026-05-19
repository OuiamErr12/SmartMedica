import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode, Dispatch, SetStateAction } from 'react';

export interface ConsultationRecord {
  id: string;
  date: string;
  case: string;
  report: string;
}

interface AppState {
  threadId: string | null;
  patientCase: string;
  questionNumber: number;
  currentQuestion: string;
  diagnosticSummary: string;
  interimCare: string;
  finalReport: string;
  history: {q: string, a: string}[];
  activeAgent: 'Supervisor' | 'Diagnostic' | 'Physician' | 'Reporter' | 'Idle';
  pastConsultations: ConsultationRecord[];
}

interface AppContextType {
  state: AppState;
  setState: Dispatch<SetStateAction<AppState>>;
  saveConsultation: (record: ConsultationRecord) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('med_history');
    return {
      threadId: null,
      patientCase: '',
      questionNumber: 0,
      currentQuestion: '',
      diagnosticSummary: '',
      interimCare: '',
      finalReport: '',
      history: [],
      activeAgent: 'Idle',
      pastConsultations: saved ? JSON.parse(saved) : []
    };
  });

  useEffect(() => {
    localStorage.setItem('med_history', JSON.stringify(state.pastConsultations));
  }, [state.pastConsultations]);

  const saveConsultation = (record: ConsultationRecord) => {
    setState(prev => ({
      ...prev,
      pastConsultations: [record, ...prev.pastConsultations].slice(0, 10) // Garder les 10 derniers
    }));
  };

  return (
    <AppContext.Provider value={{ state, setState, saveConsultation }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};
