import {create} from 'zustand';
import useAuthStore from "./useAuthStore.ts";

export interface ScanResult {
    success: boolean;
    output?: any;
    error?: string;
}

export interface UseNmapStore {
    // variables
    scanResults: ScanResult | null;
    loading: boolean;
    error: string | null;

    // functions
    basicScan: (target: string) => Promise<boolean>;
    portScan: (target: string, ports: string) => Promise<boolean>;
    allPortsScan: (target: string) => Promise<boolean>;
    aggressiveScan: (target: string) => Promise<boolean>;
    osScan: (target: string) => Promise<boolean>;
    networkScan: (network: string) => Promise<boolean>;
    stealthScan: (target: string) => Promise<boolean>;
    noPingScan: (target: string) => Promise<boolean>;
    fastScan: (target: string) => Promise<boolean>;
    clearResults: () => void;
}

const useNmapStore = create<UseNmapStore>(set => ({
    // variables
    scanResults: null,
    loading: false,
    error: null,

    // functions
    basicScan: async (target: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/basic?target=${encodeURIComponent(target)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform basic scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing basic scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform basic scan',
                loading: false
            });
            return false;
        }
    },

    portScan: async (target: string, ports: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/ports?target=${encodeURIComponent(target)}&ports=${encodeURIComponent(ports)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform port scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing port scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform port scan',
                loading: false
            });
            return false;
        }
    },

    allPortsScan: async (target: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/all_ports?target=${encodeURIComponent(target)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform all ports scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing all ports scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform all ports scan',
                loading: false
            });
            return false;
        }
    },

    aggressiveScan: async (target: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/aggressive?target=${encodeURIComponent(target)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform aggressive scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing aggressive scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform aggressive scan',
                loading: false
            });
            return false;
        }
    },

    osScan: async (target: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/os?target=${encodeURIComponent(target)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform OS scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing OS scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform OS scan',
                loading: false
            });
            return false;
        }
    },

    networkScan: async (network: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/network?network=${encodeURIComponent(network)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform network scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing network scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform network scan',
                loading: false
            });
            return false;
        }
    },

    stealthScan: async (target: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/stealth?target=${encodeURIComponent(target)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform stealth scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing stealth scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform stealth scan',
                loading: false
            });
            return false;
        }
    },

    noPingScan: async (target: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/no_ping?target=${encodeURIComponent(target)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform no ping scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing no ping scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform no ping scan',
                loading: false
            });
            return false;
        }
    },

    fastScan: async (target: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`http://localhost:8001/scan/fast?target=${encodeURIComponent(target)}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                set({
                    error: errorData.detail || 'Failed to perform fast scan',
                    loading: false
                });
                return false;
            }

            const data = await response.json();
            set({ scanResults: data, loading: false });
            return true;
        } catch (error) {
            console.error('Error performing fast scan:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to perform fast scan',
                loading: false
            });
            return false;
        }
    },

    clearResults: () => {
        set({ scanResults: null });
    }
}));

export default useNmapStore;
