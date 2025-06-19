// src/store/useFrameworksStore.ts
import { create } from 'zustand';
import useAuthStore from './useAuthStore';
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

// Framework interface
export interface Framework {
    id: string;
    name: string;
    description: string;
}

interface FrameworksStore {
    frameworks: Framework[];
    selectedFramework: Framework | null;
    loading: boolean;
    error: string | null;

    // Actions
    fetchFrameworks: () => Promise<void>;
    getFramework: (id: string) => Promise<void>;
    createFramework: (name: string, description: string) => Promise<boolean>;
    updateFramework: (framework: Framework) => Promise<boolean>;
    deleteFramework: (id: string) => Promise<boolean>;
    setSelectedFramework: (framework: Framework | null) => void;
}

const useFrameworksStore = create<FrameworksStore>((set) => ({
    frameworks: [],
    selectedFramework: null,
    loading: false,
    error: null,

    fetchFrameworks: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch frameworks');
            }

            const data = await response.json();
            set({
                frameworks: data,
                loading: false
            });
        } catch (error) {
            console.error('Error fetching frameworks:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch frameworks',
                loading: false
            });
        }
    },

    getFramework: async (id: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/api/frameworks/${id}`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch framework');
            }

            const data = await response.json();
            set({
                selectedFramework: data,
                loading: false
            });
        } catch (error) {
            console.error('Error fetching framework:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch framework',
                loading: false
            });
        }
    },

    createFramework: async (name: string, description?: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/frameworks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: JSON.stringify({ name, description })
            });

            if (!response.ok) {
                // throw new Error('Failed to create framework');
                return false;
            }

            const newFramework = await response.json();
            set(state => ({
                frameworks: [...state.frameworks, newFramework],
                loading: false
            }));
            return true;
        } catch (error) {
            // console.error('Error creating framework:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to create framework',
                loading: false
            });
            return false;
        }
    },

    updateFramework: async (framework: Framework) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/api/frameworks/${framework.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: JSON.stringify(framework)
            });

            if (!response.ok) {
                throw new Error('Failed to update framework');
            }

            const updatedFramework = await response.json();
            set(state => ({
                frameworks: state.frameworks.map(fw =>
                    fw.id === updatedFramework.id ? updatedFramework : fw
                ),
                selectedFramework: updatedFramework,
                loading: false
            }));
            return true;
        } catch (error) {
            console.error('Error updating framework:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to update framework',
                loading: false
            });
            return false;
        }
    },

    deleteFramework: async (id: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/api/frameworks/${id}`, {
                method: 'DELETE',
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete framework');
            }

            set(state => ({
                frameworks: state.frameworks.filter(framework => framework.id !== id),
                selectedFramework: state.selectedFramework?.id === id ? null : state.selectedFramework,
                loading: false
            }));
            return true;
        } catch (error) {
            console.error('Error deleting framework:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to delete framework',
                loading: false
            });
            return false;
        }
    },

    setSelectedFramework: (framework) => {
        set({ selectedFramework: framework });
    }
}));

export default useFrameworksStore;
