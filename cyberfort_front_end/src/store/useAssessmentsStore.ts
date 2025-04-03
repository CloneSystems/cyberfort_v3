import {create} from 'zustand';
import useAuthStore from "./useAuthStore.ts";

export interface Assessment {
    id:string;
    name:string;
    framework_id:string;
    user_id:string;
    progress:number;
    status:string;
    created_at:string;
    updated_at:string;
    completed_at:string;
}

interface insertAssessment {
    name:string;
    framework_id:string;
    user_id:string;
    progress:number;
    status:string;
}

interface AssessmentsStore {
    //variables
    assessments:Assessment[];
    loading: boolean;
    error: string | null;
    //functions
    fetchAssessments: () => Promise<boolean>;
    createAssessment: (assessment:insertAssessment) => Promise<boolean>; //I could use -> assessment: Partial<Assessment>
}

const useAssessmentsStore = create<AssessmentsStore>((set) => ({
    //variables
    assessments: [],
    loading: false,
    error: null,

    //functions
    fetchAssessments: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('http://localhost:8000/assessments', {
                headers: {
                    ...useAuthStore.getState().getAuthHeader()
                }
            });

            if (!response.ok) {
                return false
            }

            const data = await response.json();
            set({assessments: data, loading: false});
            return true;

        } catch (error) {
            console.error('Error fetching assessments:', error);
            set({
                error: error instanceof Error ? error.message : 'Failed to fetch assessments',
                loading: false
            });
            return false;
        }
    },

    createAssessment: async (assessment:insertAssessment) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('http://localhost:8000/assessments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...useAuthStore.getState().getAuthHeader()
                },
                body: JSON.stringify({assessment})
            });

            if (!response.ok) {
                return false;
            }

            const newAssessment = await response.json();
            set(state => ({
                assessments: [...state.assessments, newAssessment],
                loading: false
            }));
            return true;
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Failed to create assessment',
                loading: false
            });
            return false;
        }
    },


}));

export default useAssessmentsStore;
