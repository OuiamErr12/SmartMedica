import axios from 'axios';

const API_URL = 'http://localhost:8000';

export interface StartResponse {
    thread_id: string;
    status: string;
    question?: string;
    question_number?: number;
}

export interface ResumeResponse {
    status: string;
    question?: string;
    question_number?: number;
    diagnostic_summary?: string;
    interim_care?: string;
    final_report?: string;
}

export const startConsultation = async (patientCase: string): Promise<StartResponse> => {
    // 1. Create session
    const res1 = await axios.post(`${API_URL}/sessions/start`);
    const threadId = res1.data.thread_id;

    // 2. Start consultation
    const res2 = await axios.post(`${API_URL}/consultation/start`, {
        thread_id: threadId,
        patient_case: patientCase
    });

    return res2.data;
};

export const resumeConsultation = async (threadId: string, responseText: string): Promise<ResumeResponse> => {
    const res = await axios.post(`${API_URL}/consultation/resume`, {
        thread_id: threadId,
        response: responseText
    });
    return res.data;
};
