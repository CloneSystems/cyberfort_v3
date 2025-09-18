import {create} from 'zustand';
import useAuthStore from "./useAuthStore.ts";
import { semgrep_rest_api_wrapper } from "../constants/urls.ts";

export interface ScanResult {
    output?: any;
    error?: string;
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
            const response = await fetch(`${semgrep_rest_api_wrapper}/scan-zip/llm`, {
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

            const scanResults = await response.json();
            set({ scanResults, loading: false });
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
