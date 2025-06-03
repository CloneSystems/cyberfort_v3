import React, {useEffect, useState} from 'react';
import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, notification, Table, type TableProps} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import useQuestionsStore, {FrameworksQuestions} from "../store/useQuestionsStore.ts";
import useFrameworksStore from "../store/useFrameworksStore.ts";
import {FrameworksQuestionsGridColumns} from "../constants/FrameworksQuestionsGridColumns.tsx";
import useObjectiveStore, {Chapter, Objective, ObjectiveStore} from "../store/useObjectiveStore.ts";

const ManageFrameworks: React.FC = () => {

    //====Global State
    const {questions, frameworks_questions ,addQuestion, removeQuestion, clearQuestions,toggleMandatory, uploadQuestionsFromCSV, saveQuestions, fetchFrameworksQuestions} = useQuestionsStore();
    const {chapters, objectives, createChapter, updateChapter, deleteChapter, fetchObjectives, fetchChapters, createObjective, updateObjective, deleteObjective} = useObjectiveStore();

    const {frameworks, fetchFrameworks, createFramework}  = useFrameworksStore();

    //====Local State
    const [newQuestionText, setNewQuestionText] = useState<string>('');
    const [newFrameworkName, setNewFrameworkName] = useState<string>('');
    const [newFrameworkDescription, setNewFrameworkDescription] = useState<string>('');
    const [frameworkSelectedIds, setFrameworkSelectedIds] = useState<string[]>([]);
    const [api, contextHolder] = notification.useNotification();
    const [selectedTableRow, setSelectedTableRow] = useState<FrameworksQuestions>();
    const [newChapterName, setNewChapterName] = useState<string>('');


    //====On Component Mount
    useEffect(() => {
        fetchFrameworks();
    }, []);

    //====Constants
    const options = frameworks.map(framework => ({
        value: framework.id,
        label: framework.name,
        // id: framework.id
    }));


    //====Component Functions
    const handleCreateFramework = async () => {

            if (!newFrameworkName || newFrameworkName.trim() === '') {
                // Show error notification if name is empty, null, or undefined
                api.error({message: 'Framework Creation Failed', description: 'Framework name cannot be empty!', duration: 4,});
                return;
            }
            //api call
            const success = await createFramework(newFrameworkName, newFrameworkDescription);

            if (success) {
                api.success({message: 'Framework Creation Success', description: 'Framework created.', duration: 4,})
            } else {
                api.error({message: 'Framework Creation Failed', description: 'Api not responding...', duration: 4,});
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
        addQuestion(newQuestionText);
        setNewQuestionText('');
    }

    const handleFrameworkChange = async (value: string[]) => {
        // Since option.value already contains the ID, we can use the values directly
        // No need for mapping through options anymore
        const selectedIds = value.filter(Boolean); // Filter out any falsy values
        console.log("Selected option IDs:", selectedIds);
        setFrameworkSelectedIds(selectedIds);
        await fetchFrameworksQuestions(selectedIds);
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

    // Function to handle row click
    const handleRowClick = (record: FrameworksQuestions) => {
        setSelectedTableRow(record);

    };

    return (
        <div>
            {/* Add the notification context holder at the top level */}
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" defaultSelectedKeys={['1.2']} defaultOpenKeys={['1.2']} items={MenuItems()}/>
                <div className="page-content">
                    <h1 className="framework-title">Manage Frameworks</h1>

                    {/* Framework management section */}
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="name" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <input type="text" className="framework-input" placeholder="description" value={newFrameworkDescription} onChange={(e) => setNewFrameworkDescription(e.target.value)}/>
                        <button className="add-button" onClick={handleCreateFramework}>Add New Framework</button>
                        {/*<button className="add-button" onClick={handleCreateFramework}>Update Framework</button>*/}
                    </div>

                    <div className="framework-controls">
                        {/*optionRender={(option) => (<Space>{option.data.label}</Space>)}*/}
                        <Select mode="multiple" className="framework-dropdown" placeholder="select a framework" onChange={handleFrameworkChange} options={options} value={frameworkSelectedIds}/>
                        <button className="delete-button" onClick={()=>console.log('')}>Delete Framework</button>
                    </div>

                    <h1 className="framework-title" style={{ marginTop: '5rem', marginBottom: '1rem' }}>Manage Chapters/Objectives</h1>
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="Chapter Name" value={newChapterName} onChange={(e) => setNewChapterName(e.target.value)}/>
                        <button className="add-button" onClick={handleCreateChapter}>Add New Chapter</button>
                    </div>

                    <div className="framework-controls">
                        <Select mode="multiple" className="framework-dropdown" placeholder="select a Chapter" onChange={handleFrameworkChange} options={options} value={frameworkSelectedIds}/>
                        <button className="add-button" onClick={()=>saveQuestionsForSelectedFrameworks()}>Save Article</button>
                        <button className="delete-button" onClick={()=>saveQuestionsForSelectedFrameworks()}>Delete Article</button>
                        <button className="delete-button" onClick={()=>saveQuestionsForSelectedFrameworks()}>Delete Chapter</button>
                        {/*<button className="add-button" onClick={handleCreateFramework}>Update Framework</button>*/}
                    </div>

                    <div className='framework-controls' style={{marginTop:'1rem'}}>
                        <input type="text" className="framework-input" placeholder="Objective Title" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <input type="text" className="framework-input" placeholder="Requirement Description" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <input type="text" className="framework-input" placeholder="Objective Needs" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                    </div>

                    <div style={{ marginTop: '3rem', marginBottom: '1rem' }}>
                        <h1 className="framework-title">Edit Objectives</h1>
                        <Table <FrameworksQuestions>
                            columns={FrameworksQuestionsGridColumns()}
                            dataSource={frameworks_questions}
                            onChange={onFrameworksQuestionsChange}
                            showSorterTooltip={{ target: 'sorter-icon' }}
                            style={{marginTop:'1rem'}}
                            onRow={(record) => {return { onClick: () => {handleRowClick(record);} }; }}
                        />
                    </div>


                    {/* Question management section */}
                    <div style={{ marginTop: '5rem', marginBottom: '1rem' }}>
                        <h1 className="framework-title">Add Questions</h1>
                        <div style={{display: 'flex',flex:1,gap:'20px'}}>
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
                        <h1 className="framework-title">Edit Questions</h1>
                        <div className="framework-controls">
                            <input type="text" className="framework-input" placeholder="framework" value={selectedTableRow ? selectedTableRow.framework_name : ""} readOnly={true}/>
                            <input type="text" className="framework-input" placeholder="question" value={selectedTableRow ? selectedTableRow.question_text : ""} readOnly={true}/>
                            <button className="add-button" onClick={handleCreateFramework}>Delete Question</button>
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
