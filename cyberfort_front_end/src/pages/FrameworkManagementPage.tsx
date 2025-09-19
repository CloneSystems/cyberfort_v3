import React, {useEffect, useState} from 'react';
import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, notification, Table, type TableProps} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import useQuestionsStore, {FrameworksQuestions} from "../store/useQuestionsStore.ts";
import useFrameworksStore from "../store/useFrameworksStore.ts";
import useAssessmentTypesStore from "../store/useAssessmentTypesStore.ts";
import {FrameworksQuestionsGridColumns} from "../constants/FrameworksQuestionsGridColumns.tsx";
import {ObjectivesGridColumns} from "../constants/ObjectivesGridColumns.tsx";
import useObjectiveStore, {Chapter, Objective, ObjectiveStore} from "../store/useObjectiveStore.ts";
import InfoTitle from "../components/InfoTitle.tsx";
import { 
    AddFrameworkFromTemplateInfo, 
    ManageSourcesInfo, 
    ManageChaptersObjectivesInfo, 
    EditObjectivesInfo, 
    AddQuestionsInfo, 
    EditQuestionsInfo 
} from "../constants/infoContent.tsx";

const ManageFrameworks: React.FC = () => {

    //====Global State
    const {questions, frameworks_questions ,addQuestion, removeQuestion, clearQuestions,toggleMandatory, uploadQuestionsFromCSV, saveQuestions, fetchFrameworksQuestions, deleteQuestion} = useQuestionsStore();
    const {chapters, objectives, chaptersWithObjectives, createChapter, updateChapter, deleteChapter, fetchObjectives, fetchChapters, createObjective, updateObjective, deleteObjective, fetchObjectivesChecklist} = useObjectiveStore();
    const {assessmentTypes, fetchAssessmentTypes} = useAssessmentTypesStore();

    const {frameworks, fetchFrameworks, createFramework, deleteFramework, frameworkTemplates, fetchFrameworkTemplates, seedFrameworkTemplate, loading: frameworkLoading, error: frameworkError}  = useFrameworksStore();

    //====Local State
    const [newQuestionText, setNewQuestionText] = useState<string>('');
    const [newFrameworkName, setNewFrameworkName] = useState<string>('');
    const [newFrameworkDescription, setNewFrameworkDescription] = useState<string>('');
    const [frameworkSelectedIds, setFrameworkSelectedIds] = useState<string[]>([]);
    const [chapterSelectedIds, setChapterSelectedIds] = useState<string>('');
    const [api, contextHolder] = notification.useNotification();
    const [selectedTableRow, setSelectedTableRow] = useState<FrameworksQuestions>();
    const [newChapterName, setNewChapterName] = useState<string>('');

    // New state variables for objective creation
    const [objectiveTitle, setObjectiveTitle] = useState<string>('');
    const [requirementDescription, setRequirementDescription] = useState<string>('');
    const [objectiveUtilities, setObjectiveUtilities] = useState<string>('');

    // State for selected objective
    const [selectedObjective, setSelectedObjective] = useState<Objective | null>(null);

    // State for chapter objectives
    const [chapterObjectives, setChapterObjectives] = useState<Objective[]>([]);

    // State for selected assessment type
    const [selectedAssessmentType, setSelectedAssessmentType] = useState<string>('');
    
    // State for validation feedback
    const [frameworkNameError, setFrameworkNameError] = useState<string>('');
    
    // State for template seeding
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');


    //====On Component Mount
    useEffect(() => {
        fetchFrameworks();
        fetchChapters();
        fetchObjectives(); // Fetch objectives on component mount
        fetchAssessmentTypes(); // Fetch assessment types on component mount
        fetchFrameworkTemplates(); // Fetch framework templates on component mount
    }, []);

    //====Constants
    const options = frameworks.map(framework => ({
        value: framework.id,
        label: framework.name,
        // id: framework.id
    }));

    // Assessment type options
    const assessmentTypeOptions = assessmentTypes.map(assessmentType => ({
        value: assessmentType.id,
        label: assessmentType.type_name.charAt(0).toUpperCase() + assessmentType.type_name.slice(1),
    }));

    // Filter chapters based on selected framework
    // Only show chapters when exactly one framework is selected and we have chaptersWithObjectives
    const chapterOptions = frameworkSelectedIds.length === 1 && chaptersWithObjectives.length > 0
        ? chaptersWithObjectives.map(chapter => ({
            value: chapter.id,
            label: chapter.title,
        }))
        : [];

    // Framework template options
    const templateOptions = frameworkTemplates.map(template => ({
        value: template.id,
        label: template.name,
    }));



    //====Validation Functions
    const validateFrameworkName = (name: string): string => {
        if (!name || name.trim() === '') {
            return '';
        }
        
        const existingFramework = frameworks.find(fw => 
            fw.name.toLowerCase() === name.trim().toLowerCase()
        );
        
        return existingFramework ? `Framework name "${name}" already exists in your organization` : '';
    };


    const handleFrameworkNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setNewFrameworkName(value);
        setFrameworkNameError(validateFrameworkName(value));
    };

    const handleTemplateChange = (value: string) => {
        setSelectedTemplateId(value);
    };

    const handleSeedTemplate = async () => {
        if (!selectedTemplateId) {
            api.error({
                message: 'No Template Selected',
                description: 'Please select a framework template to seed!',
                duration: 4,
            });
            return;
        }

        const success = await seedFrameworkTemplate(selectedTemplateId);
        if (success) {
            api.success({
                message: 'Framework Template Seeded Successfully',
                description: `${selectedTemplateId} framework has been seeded to your organization with all questions, chapters, and objectives.`,
                duration: 4,
            });
            setSelectedTemplateId('');
            // Refresh frameworks list
            fetchFrameworks();
        } else {
            // Use the detailed error message from the store instead of generic message
            const errorMessage = frameworkError || 'Unknown error occurred while seeding framework template.';
            api.error({
                message: 'Framework Seeding Failed',
                description: errorMessage,
                duration: 4,
            });
        }
    };


    //====Component Functions
    const handleCreateFramework = async () => {

            if (!newFrameworkName || newFrameworkName.trim() === '') {
                // Show error notification if name is empty, null, or undefined
                api.error({message: 'Framework Creation Failed', description: 'Framework name cannot be empty!', duration: 4,});
                return;
            }

            // Check if framework name already exists in current organization
            const existingFramework = frameworks.find(fw => 
                fw.name.toLowerCase() === newFrameworkName.trim().toLowerCase()
            );
            
            if (existingFramework) {
                api.warning({
                    message: 'Framework Name Already Exists', 
                    description: `A framework named "${newFrameworkName}" already exists in your organization. Please choose a different name.`, 
                    duration: 6
                });
                return;
            }
            //api call
            const result = await createFramework(newFrameworkName, newFrameworkDescription);

            if (result.success) {
                api.success({message: 'Framework Creation Success', description: 'Framework created.', duration: 4,})
            } else {
                const errorMessage = result.error || 'Api not responding...';
                if (errorMessage.includes('already exists')) {
                    // Show alert confirmation for duplicate name
                    const confirmed = window.confirm(
                        `Framework name "${newFrameworkName}" already exists in your organization.\n\n` +
                        `Click OK to create it with a unique name (e.g., "${newFrameworkName} (1)"), or Cancel to choose a different name.`
                    );
                    
                    if (confirmed) {
                        // User confirmed, create with force_create = true
                        const forceResult = await createFramework(newFrameworkName, newFrameworkDescription, true);
                        if (forceResult.success) {
                            api.success({message: 'Framework Creation Success', description: 'Framework created with unique name.', duration: 4,})
                        } else {
                            api.error({message: 'Framework Creation Failed', description: forceResult.error || 'Failed to create framework', duration: 4,});
                        }
                    } else {
                        // User cancelled, show info message
                        api.info({message: 'Framework Creation Cancelled', description: 'Please choose a different framework name.', duration: 4,});
                        return; // Don't clear the input fields so user can modify the name
                    }
                } else {
                    api.error({message: 'Framework Creation Failed', description: errorMessage, duration: 4,});
                }
            }

            // Clear the input fields
            setNewFrameworkName('');
            setNewFrameworkDescription('');

    };

    const handleCreateChapter = async () => {
        // Check if exactly one framework is selected
        if (frameworkSelectedIds.length !== 1) {
            api.error({message: 'Chapter Creation Failed', description: 'Please select exactly one framework to create a chapter!', duration: 4,});
            return;
        }

        // Check if chapter name is not empty
        if (!newChapterName || newChapterName.trim() === '') {
            api.error({message: 'Chapter Creation Failed', description: 'Chapter name cannot be empty!', duration: 4,});
            return;
        }

        // Call the createChapter function with the chapter name and the selected framework ID
        const success = await createChapter(newChapterName, frameworkSelectedIds[0]);

        if (success) {api.success({message: 'Chapter Creation Success', description: 'Chapter created successfully.', duration: 4,});
            // Clear the input field
            setNewChapterName('');
        } else {api.error({message: 'Chapter Creation Failed', description: 'Failed to create chapter. Please try again.', duration: 4,});
        }
    };

    const saveQuestionsForSelectedFrameworks = async () => {

        if(frameworkSelectedIds.length <= 0) {
            api.error({
                message: 'No Framework Selected',
                description: 'Please select at least one framework to save questions for!',
                duration: 4,
            });
            return;
        }

        if (questions && questions.length > 0) {
            const invalidQuestions = questions.filter(q => !q.text || q.text.trim() === '');

            if (invalidQuestions.length > 0) {
                api.error({
                    message: 'Invalid Question(s) Found',
                    description: 'Question text cannot be empty!',
                    duration: 4,
                });
                return;
            }

            //all questions are valid - proceed with api call
            const success = await saveQuestions(frameworkSelectedIds);
            if (success) {
                api.success({
                    message: 'Questions Creation Success',
                    description: 'Questions created.',
                    duration: 4,
                });

                // Clear questions from the store
                clearQuestions();
                setNewQuestionText('');
                setFrameworkSelectedIds([]);
            } else {
                api.error({
                    message: 'Questions Creation Failed',
                    description: 'Api not responding...',
                    duration: 4,
                });
            }

        } else {
            api.error({
                message: 'No Questions Found',
                description: 'Please add at least one question.',
                duration: 4,
            });
        }
    }

    const handleAddingNewQuestion = () => {
        if (!newQuestionText || newQuestionText.trim() === '') {
            api.error({
                message: 'Invalid Question',
                description: 'Question text cannot be empty!',
                duration: 4,
            })
            return;
        }
        
        if (!selectedAssessmentType || selectedAssessmentType.trim() === '') {
            api.error({
                message: 'Assessment Type Required',
                description: 'Please select an assessment type for the question!',
                duration: 4,
            })
            return;
        }
        
        addQuestion(newQuestionText, selectedAssessmentType);
        setNewQuestionText('');
    }

    // Function to handle deleting a question from frameworks
    const handleDeleteQuestion = async () => {
        // Check if a question is selected
        if (!selectedTableRow) {
            api.error({
                message: 'Question Deletion Failed',
                description: 'Please select a question to delete first!',
                duration: 4,
            });
            return;
        }

        // Call the deleteQuestion function with the selected question ID
        const success = await deleteQuestion(selectedTableRow.question_id);

        if (success) {
            api.success({
                message: 'Question Deletion Success',
                description: 'Question deleted successfully.',
                duration: 4,
            });

            // Clear the selected row
            setSelectedTableRow(null);

            // Refresh the frameworks_questions list if there are selected frameworks
            if (frameworkSelectedIds.length > 0) {
                await fetchFrameworksQuestions(frameworkSelectedIds);
            }
        } else {
            api.error({
                message: 'Question Deletion Failed',
                description: 'Failed to delete question. Please try again.',
                duration: 4,
            });
        }
    }

    const handleFrameworkChange = async (value: string[]) => {
        // Since option.value already contains the ID, we can use the values directly
        // No need for mapping through options anymore
        const selectedIds = value.filter(Boolean); // Filter out any falsy values
        setFrameworkSelectedIds(selectedIds);

        // Clear selected chapter and related data when framework selection changes
        setChapterSelectedIds('');
        setChapterObjectives([]);
        setSelectedObjective(null);
        setObjectiveTitle('');
        setRequirementDescription('');
        setObjectiveUtilities('');

        // If exactly one framework is selected, fetch its specific chapters
        if (selectedIds.length === 1) {
            await fetchObjectivesChecklist(selectedIds[0]);
        }

        await fetchFrameworksQuestions(selectedIds);
    };

    const handleChapterChange = async (value: string) => {
        setChapterSelectedIds(value);

        // Clear selected objective and form fields
        setSelectedObjective(null);
        setObjectiveTitle('');
        setRequirementDescription('');
        setObjectiveUtilities('');

        // Use the working objectives checklist endpoint instead
        if (frameworkSelectedIds.length === 1) {
            await fetchObjectivesChecklist(frameworkSelectedIds[0]);
            
            // Get the chapters with objectives from the store
            const chaptersWithObjectives = useObjectiveStore.getState().chaptersWithObjectives;
            
            // Find the selected chapter and get its objectives
            const selectedChapter = chaptersWithObjectives.find(chapter => chapter.id === value);
            
            if (selectedChapter) {
                setChapterObjectives(selectedChapter.objectives);
            } else {
                setChapterObjectives([]);
            }
        } else {
            setChapterObjectives([]);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            await uploadQuestionsFromCSV(file);
            // Reset the file input
            e.target.value = '';
        }

    };

     const onFrameworksQuestionsChange: TableProps<FrameworksQuestions>['onChange'] = (pagination, filters, sorter, extra) => {
        console.log('params', pagination, filters, sorter, extra);
    };

    const onObjectivesChange: TableProps<Objective>['onChange'] = (pagination, filters, sorter, extra) => {
        console.log('objectives params', pagination, filters, sorter, extra);
    };

    // Function to handle row click for objectives
    const handleObjectiveRowClick = (objective: Objective) => {
        console.log('Clicked objective:', objective);
        setSelectedObjective(objective);

        // Populate form fields with objective data
        setObjectiveTitle(objective.title);
        setRequirementDescription(objective.requirement_description || '');
        setObjectiveUtilities(objective.objective_utilities || '');
        
        console.log('Set objective title:', objective.title);
        console.log('Set requirement description:', objective.requirement_description || '');
        console.log('Set objective utilities:', objective.objective_utilities || '');
    };

    // Function to handle row click for framework questions
    const handleRowClick = (record: FrameworksQuestions) => {
        setSelectedTableRow(record);
    };

    // Function to handle deleting the selected objective
    const handleDeleteObjective = async () => {
        // Check if an objective is selected
        if (!selectedObjective) {
            api.error({
                message: 'Objective Deletion Failed',
                description: 'Please select an objective to delete first!',
                duration: 4,
            });
            return;
        }

        // Call the deleteObjective function with the selected objective ID
        const success = await deleteObjective(selectedObjective.id);

        if (success) {
            api.success({
                message: 'Objective Deletion Success',
                description: 'Objective deleted successfully.',
                duration: 4,
            });

            // Clear the form fields and selected objective
            setObjectiveTitle('');
            setRequirementDescription('');
            setObjectiveUtilities('');
            setSelectedObjective(null);

            // Fetch all objectives to ensure we have the latest data
            await fetchObjectives();

            // Get the latest objectives directly from the store
            const latestObjectives = useObjectiveStore.getState().objectives;

            // Refresh the objectives for the selected chapter using the latest data
            const filteredObjectives = latestObjectives.filter(obj => obj.chapter_id === chapterSelectedIds);
            setChapterObjectives(filteredObjectives);
        } else {
            api.error({
                message: 'Objective Deletion Failed',
                description: 'Failed to delete objective. Please try again.',
                duration: 4,
            });
        }
    };

    // Function to handle deleting the selected chapter
    const handleDeleteChapter = async () => {
        // Check if a chapter is selected
        if (!chapterSelectedIds || chapterSelectedIds.trim() === '') {
            api.error({
                message: 'Chapter Deletion Failed',
                description: 'Please select a chapter to delete first!',
                duration: 4,
            });
            return;
        }

        // Call the deleteChapter function with the selected chapter ID
        const success = await deleteChapter(chapterSelectedIds);

        if (success) {
            api.success({
                message: 'Chapter Deletion Success',
                description: 'Chapter deleted successfully.',
                duration: 4,
            });

            // Clear the form fields, selected objective, and chapter selection
            setObjectiveTitle('');
            setRequirementDescription('');
            setObjectiveUtilities('');
            setSelectedObjective(null);
            setChapterSelectedIds('');
            setChapterObjectives([]);
        } else {
            api.error({
                message: 'Chapter Deletion Failed',
                description: 'Failed to delete chapter. Please try again.',
                duration: 4,
            });
        }
    };

    const handleCreateObjective = async () => {
        // Check if a chapter is selected
        if (!chapterSelectedIds || chapterSelectedIds.trim() === '') {
            api.error({
                message: 'Objective Creation Failed',
                description: 'Please select a chapter first!',
                duration: 4,
            });
            return;
        }

        // Validate required fields
        if (!objectiveTitle || objectiveTitle.trim() === '') {
            api.error({
                message: 'Objective Creation Failed',
                description: 'Objective title cannot be empty!',
                duration: 4,
            });
            return;
        }

        if (!requirementDescription || requirementDescription.trim() === '') {
            api.error({
                message: 'Objective Creation Failed',
                description: 'Requirement description cannot be empty!',
                duration: 4,
            });
            return;
        }

        if (!objectiveUtilities || objectiveUtilities.trim() === '') {
            api.error({
                message: 'Objective Creation Failed',
                description: 'Objective needs cannot be empty!',
                duration: 4,
            });
            return;
        }

        // Call the createObjective function with the required parameters
        // Using empty string for body as it's not used in the UI
        const success = await createObjective(
            objectiveTitle,
            "", // body is not used in the UI
            chapterSelectedIds,
            requirementDescription,
            objectiveUtilities
        );

        if (success) {
            api.success({
                message: 'Objective Creation Success',
                description: 'Objective created successfully.',
                duration: 4,
            });

            // Clear the input fields
            setObjectiveTitle('');
            setRequirementDescription('');
            setObjectiveUtilities('');

            // Fetch all objectives to ensure we have the latest data including the newly created objective
            await fetchObjectives();

            // Get the latest objectives directly from the store
            const latestObjectives = useObjectiveStore.getState().objectives;

            // Refresh the objectives for the selected chapter using the latest data
            const filteredObjectives = latestObjectives.filter(obj => obj.chapter_id === chapterSelectedIds);
            setChapterObjectives(filteredObjectives);
        } else {
            api.error({
                message: 'Objective Creation Failed',
                description: 'Failed to create objective. Please try again.',
                duration: 4,
            });
        }
    };

    const handleClonableFrameworkChange = (value: string[]) => {
        setSelectedClonableFrameworkIds(value);
    };

    const handleCloneFrameworks = async () => {
        if (selectedClonableFrameworkIds.length === 0) {
            api.error({
                message: 'No Frameworks Selected',
                description: 'Please select at least one framework to clone!',
                duration: 4,
            });
            return;
        }

        // Validate framework names to prevent duplicates
        const frameworksToClone = clonableFrameworks.filter(fw => 
            selectedClonableFrameworkIds.includes(fw.id)
        );

        const duplicateNames = [];
        const existingFrameworkNames = frameworks.map(fw => fw.name.toLowerCase());

        for (const framework of frameworksToClone) {
            let proposedName;
            
            if (customFrameworkName && customFrameworkName.trim() && selectedClonableFrameworkIds.length === 1) {
                // Single framework with custom name
                proposedName = customFrameworkName.trim().toLowerCase();
            } else if (customFrameworkName && customFrameworkName.trim() && selectedClonableFrameworkIds.length > 1) {
                // Multiple frameworks with custom prefix
                const originalName = framework.name.split(' (from ')[0]; // Remove existing org suffix
                proposedName = `${customFrameworkName.trim()} - ${originalName}`.toLowerCase();
            } else {
                // Default naming pattern - extract base name without org suffix
                const baseName = framework.name.split(' (from ')[0];
                proposedName = `${baseName} (cloned from `.toLowerCase();
                
                // Check if any existing framework starts with this pattern
                const conflictExists = existingFrameworkNames.some(name => 
                    name.startsWith(proposedName)
                );
                
                if (conflictExists) {
                    duplicateNames.push(baseName);
                }
                continue; // Skip individual name check for default pattern as backend handles numbering
            }
            
            // Check for exact name conflicts for custom names
            if (existingFrameworkNames.includes(proposedName)) {
                duplicateNames.push(proposedName);
            }
        }

        if (duplicateNames.length > 0) {
            api.warning({
                message: 'Framework Name Conflicts Detected',
                description: `The following framework names already exist in your organization: ${duplicateNames.join(', ')}. Please choose a different custom name or the system will automatically add numbers to make them unique.`,
                duration: 8,
            });
            
            // Don't return here - let user choose to proceed or cancel
            const confirmed = window.confirm(
                `Framework name conflicts detected:\n${duplicateNames.join('\n')}\n\n` +
                `Click OK to proceed (system will add numbers for uniqueness), or Cancel to modify the name.`
            );
            
            if (!confirmed) {
                api.info({
                    message: 'Framework Cloning Cancelled',
                    description: 'Please modify the custom name or deselect conflicting frameworks.',
                    duration: 4,
                });
                return;
            }
        }

        const success = await cloneFrameworks(selectedClonableFrameworkIds, customFrameworkName);
        if (success) {
            api.success({
                message: 'Frameworks Cloned Successfully',
                description: 'Selected frameworks have been cloned with their questions and objectives.',
                duration: 4,
            });
            setSelectedClonableFrameworkIds([]);
            setCustomFrameworkName('');
            // Refresh both frameworks and clonable frameworks lists
            fetchFrameworks();
            fetchClonableFrameworks(); // Refresh the cloning dropdown
        } else {
            api.error({
                message: 'Framework Cloning Failed',
                description: 'Failed to clone the selected frameworks. Please try again.',
                duration: 4,
            });
        }
    };

    const handleDeleteFramework = async () => {
        if (frameworkSelectedIds.length === 0) {
            api.error({
                message: 'No Framework Selected',
                description: 'Please select at least one framework to delete!',
                duration: 4,
            });
            return;
        }

        // Show confirmation dialog
        const confirmed = window.confirm(
            `Are you sure you want to delete the selected framework(s)?\n\n` +
            `This action will permanently delete the framework(s) and all associated questions, assessments, and answers.\n\n` +
            `This action cannot be undone.`
        );

        if (confirmed) {
            let deleteSuccessCount = 0;
            let deleteFailCount = 0;

            for (const frameworkId of frameworkSelectedIds) {
                const success = await deleteFramework(frameworkId);
                if (success) {
                    deleteSuccessCount++;
                } else {
                    deleteFailCount++;
                }
            }

            if (deleteSuccessCount > 0) {
                api.success({
                    message: 'Framework Deletion Success',
                    description: `${deleteSuccessCount} framework(s) deleted successfully.`,
                    duration: 4,
                });
                // Clear selected frameworks and refresh list
                setFrameworkSelectedIds([]);
                fetchFrameworks();
            }

            if (deleteFailCount > 0) {
                api.error({
                    message: 'Framework Deletion Failed',
                    description: `Failed to delete ${deleteFailCount} framework(s). Please try again.`,
                    duration: 4,
                });
            }
        } else {
            api.info({
                message: 'Framework Deletion Cancelled',
                description: 'No frameworks were deleted.',
                duration: 3,
            });
        }
    };

    return (
        <div>
            {/* Add the notification context holder at the top level */}
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" defaultSelectedKeys={['admin.3']} defaultOpenKeys={['admin']} items={MenuItems()}/>
                <div className="page-content">
                    {/* Add Framework from template Section */}
                    <InfoTitle 
                        title="Add Framework from Template" 
                        infoContent={AddFrameworkFromTemplateInfo}
                        className="framework-title"
                        style={{ marginBottom: '1rem' }}
                    />
                    <div className="framework-controls" style={{ marginBottom: '1rem' }}>
                        <Select 
                            className="framework-dropdown" 
                            placeholder="Select a framework template to seed" 
                            onChange={handleTemplateChange} 
                            options={templateOptions} 
                            value={selectedTemplateId || undefined}
                            showSearch
                            filterOption={(input, option) =>
                                (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())
                            }
                            style={{ minWidth: '300px', marginRight: '10px' }}
                        />
                        <button
                            className="add-button"
                            onClick={handleSeedTemplate}
                            disabled={frameworkLoading}
                        >
                            {frameworkLoading ? 'Seeding...' : 'Seed'}
                        </button>
                    </div>

                    <InfoTitle 
                        title="Manage Sources" 
                        infoContent={ManageSourcesInfo}
                        className="framework-title"
                    />

                    {/* Framework management section */}
                    <div className="framework-controls">
                        <input 
                            type="text" 
                            className="framework-input"
                            placeholder="name" 
                            value={newFrameworkName} 
                            onChange={handleFrameworkNameChange}
                            style={{ borderColor: frameworkNameError ? '#ff4d4f' : undefined }}
                            title={frameworkNameError || ''}
                        />
                        <input type="text" className="framework-input" placeholder="description" value={newFrameworkDescription} onChange={(e) => setNewFrameworkDescription(e.target.value)}/>
                        <button 
                            className="add-button" 
                            onClick={handleCreateFramework}
                            disabled={!!frameworkNameError || !newFrameworkName.trim()}
                            style={{ 
                                opacity: (frameworkNameError || !newFrameworkName.trim()) ? 0.5 : 1,
                                cursor: (frameworkNameError || !newFrameworkName.trim()) ? 'not-allowed' : 'pointer'
                            }}
                        >
                            Add New Framework
                        </button>
                        {/*<button className="add-button" onClick={handleCreateFramework}>Update Framework</button>*/}
                    </div>

                    <div className="framework-controls">
                        {/*optionRender={(option) => (<Space>{option.data.label}</Space>)}*/}
                        <Select mode="multiple" className="framework-dropdown" placeholder="select a framework" onChange={handleFrameworkChange} options={options} value={frameworkSelectedIds}/>
                        <button className="delete-button" onClick={handleDeleteFramework}>Delete Framework</button>
                    </div>


                    <InfoTitle 
                        title="Manage Chapters/Objectives" 
                        infoContent={ManageChaptersObjectivesInfo}
                        className="framework-title"
                        style={{ marginTop: '5rem', marginBottom: '1rem' }}
                    />
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="Chapter Name" value={newChapterName} onChange={(e) => setNewChapterName(e.target.value)}/>
                        <button className="add-button" onClick={handleCreateChapter}>Add New Chapter</button>
                    </div>

                    <div className="framework-controls">
                        <Select
                            className="framework-dropdown"
                            placeholder="select a Chapter"
                            onChange={handleChapterChange}
                            options={chapterOptions}
                            value={chapterSelectedIds || undefined}
                            disabled={frameworkSelectedIds.length !== 1}
                        />
                        <button className="add-button" onClick={handleCreateObjective}>Save Article</button>
                        <button className="delete-button" onClick={handleDeleteObjective}>Delete Article</button>
                        <button className="delete-button" onClick={handleDeleteChapter}>Delete Chapter</button>
                        {/*<button className="add-button" onClick={handleCreateFramework}>Update Framework</button>*/}
                    </div>

                    <div className='framework-controls' style={{marginTop:'1rem'}}>
                        <input type="text" className="framework-input" placeholder="Objective Title" value={objectiveTitle} onChange={(e) => setObjectiveTitle(e.target.value)}/>
                        <input type="text" className="framework-input" placeholder="Requirement Description" value={requirementDescription} onChange={(e) => setRequirementDescription(e.target.value)}/>
                        <input type="text" className="framework-input" placeholder="Objective Needs" value={objectiveUtilities} onChange={(e) => setObjectiveUtilities(e.target.value)}/>
                    </div>

                    <div style={{ marginTop: '3rem', marginBottom: '1rem' }}>
                        <InfoTitle 
                            title="Edit Objectives" 
                            infoContent={EditObjectivesInfo}
                            className="framework-title"
                        />
                        <Table<Objective>
                            columns={ObjectivesGridColumns()}
                            dataSource={chapterObjectives.map(obj => ({ ...obj, key: obj.id }))}
                            onChange={onObjectivesChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            rowKey="id"
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {
                                return {
                                    onClick: () => {
                                        console.log("Table row clicked:", record);
                                        handleObjectiveRowClick(record);
                                    }
                                };
                            }}
                        />
                    </div>


                    {/* Question management section */}
                    <div style={{ marginTop: '5rem', marginBottom: '1rem' }}>
                        <InfoTitle 
                            title="Add Questions" 
                            infoContent={AddQuestionsInfo}
                            className="framework-title"
                        />
                        <div style={{display: 'flex',flex:1,gap:'20px'}}>
                            <Select
                                placeholder="Type"
                                className="question-input no-border-select"
                                options={assessmentTypeOptions}
                                value={selectedAssessmentType || undefined}
                                onChange={setSelectedAssessmentType}
                            />
                            <input type="text" className="question-input" placeholder="enter your question(request)" value={newQuestionText} onChange={(e) => setNewQuestionText(e.target.value)}/>
                            <button className="add-button" onClick={handleAddingNewQuestion}>Add Question</button>
                            <button className="add-button" onClick={()=>saveQuestionsForSelectedFrameworks()}>Save Questions</button>
                            <label className="upload-button">Upload Questions(*.csv)
                                <input type="file" accept=".csv" className="hidden-input" onChange={(e)=>handleFileUpload(e)}/>
                            </label>
                        </div>
                    </div>

                    {/* Questions list */}
                    <div className="questions-list">
                        {questions.map((question) => (
                            <div key={question.id} className="question-item">
                                <p className="question-text">{question.text}</p>
                                <div className="question-options">
                                    <span className="mandatory-label">mandatory</span>
                                    <input type="checkbox" checked={question.mandatory} onChange={() => toggleMandatory(question.id)} className="mandatory-checkbox"/>
                                    <button className="delete-button" onClick={() => removeQuestion(question.id)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ marginTop: '5rem', marginBottom: '1rem' }}>
                        <InfoTitle 
                            title="Edit Questions" 
                            infoContent={EditQuestionsInfo}
                            className="framework-title"
                        />
                        <div className="framework-controls">
                            <input type="text" className="framework-input" placeholder="framework" value={selectedTableRow ? selectedTableRow.framework_name : ""} readOnly={true}/>
                            <input type="text" className="framework-input" placeholder="question" value={selectedTableRow ? selectedTableRow.question_text : ""} readOnly={true}/>
                            <button className="delete-button" onClick={handleDeleteQuestion}>Delete Question</button>
                            {/*<button className="add-button" onClick={handleCreateFramework}>Update Question</button>*/}
                        </div>
                        <Table <FrameworksQuestions>
                            columns={FrameworksQuestionsGridColumns()}
                            dataSource={frameworks_questions}
                            onChange={onFrameworksQuestionsChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {return { onClick: () => {handleRowClick(record);} }; }}
                        />
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ManageFrameworks;
