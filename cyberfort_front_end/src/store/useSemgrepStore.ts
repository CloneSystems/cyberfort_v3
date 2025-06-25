import {create} from 'zustand';
import useAuthStore from "./useAuthStore.ts";
import { semgrep_rest_api_wrapper, ollama_llm_api, llm_name } from "../constants/urls.ts";

export interface ScanResult {
    output?: any;
    error?: string;
}

// Helper function to process scan results through Ollama LLM API
async function processWithLLM(rawScanResults: any): Promise<any> {
    try {
        const prompt = `analyse the below semgrep scan results and return a human readable report. The scan results data are: ${JSON.stringify(rawScanResults)}`;

        const ollamaResponse = await fetch(ollama_llm_api, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: llm_name,
                prompt: prompt,
                stream: false
            })
        });

        if (!ollamaResponse.ok) {
            throw new Error('Failed to process scan results with LLM');
        }

        const llmData = await ollamaResponse.json();

        // Extract only the "response" property from the Ollama API response
        const humanReadableReport = llmData.response;

        // Return only the human readable report
        return humanReadableReport;
    } catch (error) {
        console.error('Error processing with LLM:', error);
        // Return error message
        return {
            output: "Failed to process scan results with LLM. Showing raw data instead.",
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

export interface UseSemgrepStore {
    // variables
    scanResults: ScanResult | null;
    loading: boolean;
    error: string | null;
    configOptions: string[];
    apiHealthStatus: string | null;

    // functions
    checkHealth: () => Promise<boolean>;
    scanZipFile: (file: File, config: string) => Promise<boolean>;
    clearResults: () => void;
}

const useSemgrepStore = create<UseSemgrepStore>(set => ({
    // variables
    scanResults: null,
    loading: false,
    error: null,
    apiHealthStatus: null,
    configOptions: ['auto', 'p/ci', 'p/security-audit', 'p/owasp-top-ten'],

    // functions
    checkHealth: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${semgrep_rest_api_wrapper}/`, {
                headers: {...useAuthStore.getState().getAuthHeader()},
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to check Semgrep API health',
                    loading: false,
                    apiHealthStatus: null
                });
                return false;
            }

            const data = await response.json();
            console.log('Semgrep API health check response:', data);
            set({
                loading: false,
                apiHealthStatus: data.message || 'API is healthy but no message provided'
            });
            return true;
        } catch (error) {
            console.error('Error checking Semgrep API health:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to check Semgrep API health',
                loading: false,
                apiHealthStatus: null
            });
            return false;
        }
    },

    scanZipFile: async (file: File, config: string) => {
        set({ loading: true, error: null });
        try {
            // Create a FormData object to send the file
            const formData = new FormData();
            formData.append('file', file);
            formData.append('config', config);

            // When sending FormData, don't set Content-Type header, browser will set it automatically
            const response = await fetch(`${semgrep_rest_api_wrapper}/scan-zip`, {
                method: 'POST',
                headers: {...useAuthStore.getState().getAuthHeader()},
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to scan ZIP file',
                    loading: false
                });
                return false;
            }

            const rawData = await response.json();

            // Process the raw scan results through Ollama LLM
            const processedData = await processWithLLM(rawData);

            // If processedData is a string, wrap it in a ScanResult object
            const scanResult: ScanResult = typeof processedData === 'string'
                ? { output: processedData }
                : processedData;

            set({ scanResults: scanResult, loading: false });
            return true;
        } catch (error) {
            console.error('Error scanning ZIP file:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to scan ZIP file',
                loading: false
            });
            return false;
        }
    },

    clearResults: () => {
        set({ scanResults: null });
    }
}));

export default useSemgrepStore;
