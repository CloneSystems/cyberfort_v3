import {create} from "zustand";
import useAuthStore from "./useAuthStore.ts";
import { cyberfort_back_end_rest_api } from "../constants/urls.ts";

export interface Chapter{
    id: string;
    title: string;
    framework_id: string;
}

export interface Objective {
    id: string;
    title: string;
    body: string | null;
    chapter_id: string;
    requirement_description: string | null;
    objective_utilities: string | null;
}

export interface ObjectiveStore {
    //variables
    chapters: Chapter[];
    objectives: Objective[];
    loading: boolean;
    error: string | null;

    //functions
    createChapter: (title:string, framework_id:string) => Promise<boolean>;
    updateChapter: (title:string, framework_id:string, id:string) => Promise<boolean>;
    deleteChapter: (id:string) => Promise<boolean>;
    fetchObjectives: () => Promise<boolean>;
    fetchChapters: () => Promise<boolean>;
    createObjective: (title:string, body:string, chapter_id:string, requirement_description:string, objective_utilities:string) => Promise<boolean>;
    updateObjective: (title:string, body:string, chapter_id:string, requirement_description:string, objective_utilities:string, id:string) => Promise<boolean>;
    deleteObjective: (id:string) => Promise<boolean>;
}

const useObjectiveStore = create<ObjectiveStore>(set =>({
    //variables
    chapters: [],
    objectives: [],
    loading: false,
    error: null,

    // Chapter management functions
    createChapter: async (title: string, framework_id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({title: title, framework_id: framework_id});
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/create_chapter`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            const newChapter = await response.json();
            set(state => ({chapters: [...state.chapters, newChapter], loading: false}));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to create chapter',
                loading: false
            });
            return false;
        }
    },

    updateChapter: async (title: string, framework_id: string, id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({title: title, framework_id: framework_id, id: id});
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/update_chapter`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            const updatedChapter = await response.json();
            set(state => ({
                chapters: state.chapters.map(chapter => chapter.id === id ? updatedChapter : chapter),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to update chapter',
                loading: false
            });
            return false;
        }
    },

    deleteChapter: async (id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({id: id});
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/delete_chapter`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            set(state => ({
                chapters: state.chapters.filter(chapter => chapter.id !== id),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to delete chapter',
                loading: false
            });
            return false;
        }
    },

    fetchChapters: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/get_all_chapters`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({chapters: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching chapters:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch chapters',
                loading: false
            });
            return false;
        }
    },

    // Objective management functions
    createObjective: async (title: string, body: string, chapter_id: string, requirement_description: string, objective_utilities: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            title: title,
            body: body,
            chapter_id: chapter_id,
            requirement_description: requirement_description,
            objective_utilities: objective_utilities
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/create_objective`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            const newObjective = await response.json();
            set(state => ({objectives: [...state.objectives, newObjective], loading: false}));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to create objective',
                loading: false
            });
            return false;
        }
    },

    updateObjective: async (title: string, body: string, chapter_id: string, requirement_description: string, objective_utilities: string, id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({
            title: title,
            body: body,
            chapter_id: chapter_id,
            requirement_description: requirement_description,
            objective_utilities: objective_utilities,
            id: id
        });
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/update_objective`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            const updatedObjective = await response.json();
            set(state => ({
                objectives: state.objectives.map(objective => objective.id === id ? updatedObjective : objective),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to update objective',
                loading: false
            });
            return false;
        }
    },

    deleteObjective: async (id: string) => {
        set({loading: true, error: null});
        const payload = JSON.stringify({id: id});
        console.log('Request payload:', payload);
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/delete_objective`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: payload
            });

            if (!response.ok) {
                return false;
            }

            set(state => ({
                objectives: state.objectives.filter(objective => objective.id !== id),
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to delete objective',
                loading: false
            });
            return false;
        }
    },

    fetchObjectives: async () => {
        set({loading: true, error: null});
        try {
            const response = await fetch(`${cyberfort_back_end_rest_api}/objectives/get_all_objectives`, {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });
            if (!response.ok) {
                return false;
            }
            const data = await response.json();
            console.log(data);
            set({objectives: data, loading: false});
            return true;
        } catch (error) {
            console.error('Error fetching objectives:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch objectives',
                loading: false
            });
            return false;
        }
    }
}));

export default useObjectiveStore;
