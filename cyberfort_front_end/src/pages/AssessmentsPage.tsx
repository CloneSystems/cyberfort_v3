// import React from 'react';

import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, notification, Select, SelectProps} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {ChangeEvent, useEffect, useRef, useState} from "react";
import useFrameworksStore from "../store/useFrameworksStore.ts";
import useAssessmentTypesStore from "../store/useAssessmentTypesStore.ts";
import useAssessmentsStore, {
    Answer,
    AnswerUpdateRequest,
    CustomFile,
    FrameworkAndUser,
    FrameworkUserAndAssessmentType
} from "../store/useAssessmentsStore.ts";
import InfoTitle from "../components/InfoTitle.tsx";
import { AssessmentsInfo } from "../constants/infoContent.tsx";
import useUserStore from "../store/useUserStore.ts";
import usePolicyStore from "../store/usePolicyStore.ts";
import {exportToPdf} from "../utils/pdfUtils.ts";

const AssessmentsPage = () => {

    //Global State
    const {fetchFrameworks, frameworks} = useFrameworksStore();
    const {assessmentTypes, fetchAssessmentTypes} = useAssessmentTypesStore();
    const {fetchAssessmentsForFrameworkAndUser, fetchAssessmentsForFrameworkUserAndAssessmentType, assessments, createAssessment, error, fetchAssessmentAnswers, answers, updateAnswerLocally, updateAnswerPermanently, clearAnswers, deleteAssessment, removeAssessmentFromState, deleteAnswerPermanently, downloadZip} = useAssessmentsStore();
    const {fetchCurrentUser, current_user} = useUserStore();
    const {fetchPolicies, policies} = usePolicyStore();

    //Local State
    const [api, contextHolder] = notification.useNotification();
    const [assessmentName, setAssessmentName] = useState<string>('');
    const [assessmentDropdownIsDisabled, setassessmentDropdownIsDisabled] = useState<boolean>(true);
    const [currentFrameworkId, setCurrentFrameworkId] = useState<string>('');
    const [selectedAssessment, setSelectedAssessment] = useState<string | undefined>(undefined);
    const [selectedAssessmentType, setSelectedAssessmentType] = useState<string>('');
    const [showElement, setShowElement] = useState<boolean>(true);

    //Constants
    const framework_options = frameworks.map(framework => ({
        value:framework.id,
        label: framework.organisation_domain ? `${framework.name}(${framework.organisation_domain})` : framework.name
    }));

    const assessmentType_options = assessmentTypes.map(assessmentType => ({
        value: assessmentType.id,
        label: assessmentType.type_name.charAt(0).toUpperCase() + assessmentType.type_name.slice(1),
    }));

    const assessment_options = assessments.map(assessment => ({
        value:assessment.id,
        label: assessment.name
    }));

    const policy_options = policies.map(policy => ({
        value: policy.id,
        label: policy.title
    }));

    const exportToPdfRef = useRef<HTMLDivElement>(null);

    //On Component Mount -> YOU SHOULD FETCH FRAMEWORKS AND ASSESSMENTS FROM BACKEND ONLY ON PAGE REFRESH. LOAD THEM FROM THE APP LAUNCH! NOT HERE
    useEffect(() => {
        // fetchCurrentUser() is now handled by ProtectedRoute component
        fetchFrameworks();
        fetchAssessmentTypes();
        fetchPolicies();
        clearAnswers();
    }, []);

    useEffect(() => {
        if (!currentFrameworkId || currentFrameworkId.length === 0 || 
            !selectedAssessmentType || selectedAssessmentType.length === 0 || 
            !assessments || assessments.length === 0) {
            setassessmentDropdownIsDisabled(true);
        } else {
            setassessmentDropdownIsDisabled(false);
        }
    }, [currentFrameworkId, selectedAssessmentType, assessments]);

    //Component Functions
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());


    const onAssessmentChange = async (value: string) => {
        console.log(`assessment id : ${value}`);
        // clearAnswers();
        setSelectedAssessment(value);
        const success = await fetchAssessmentAnswers(value);
        if (!success) {
            api.error({message: 'Answers fetching Failed', description: 'Api not responding...' + error, duration: 4,})
        }
    };

    const onFrameworkChange = async (value: string) => {
        // console.log(`framework id : ${value}`);
        setCurrentFrameworkId(value);
        //clear assessments and questions
        setSelectedAssessment(undefined);
        // clearAssessments();
        clearAnswers();

        if (selectedAssessmentType) {
            // If assessment type is selected, fetch filtered assessments
            const request: FrameworkUserAndAssessmentType = {
                framework_id: value,
                user_id: current_user.id,
                assessment_type_id: selectedAssessmentType
            }
            await fetchAssessmentsForFrameworkUserAndAssessmentType(request);
        } else {
            // Otherwise, fetch all assessments for framework
            const request: FrameworkAndUser = {
                framework_id: value,
                user_id: current_user.id,
            }
            await fetchAssessmentsForFrameworkAndUser(request);
        }
    }

    const onAssessmentTypeChange = async (value: string) => {
        setSelectedAssessmentType(value);
        //clear assessments and questions
        setSelectedAssessment(undefined);
        clearAnswers();

        if (currentFrameworkId) {
            // If framework is selected, fetch filtered assessments
            const request: FrameworkUserAndAssessmentType = {
                framework_id: currentFrameworkId,
                user_id: current_user.id,
                assessment_type_id: value
            }
            await fetchAssessmentsForFrameworkUserAndAssessmentType(request);
        }
    }

    const onCreateAssessment = async () => {
        if (!assessmentName || assessmentName.trim() === '' || !currentFrameworkId || currentFrameworkId.trim() === '' || !selectedAssessmentType || selectedAssessmentType.trim() === '' || !current_user || !current_user.id || current_user.id.trim() === '') {
            api.error({message: 'Invalid Assessment Data', description: 'Assessment must include Name, Framework, Assessment Type and User!', duration: 4,})
            return;
        }
        const newAssessment = {
            name: assessmentName,
            framework_id: currentFrameworkId,
            user_id: current_user.id,
            assessment_type_id: selectedAssessmentType,
            progress: 0,
            status: 'in progress',
        }
        const success = await createAssessment(newAssessment)
        if (success) {
            api.success({message: 'Assessment Creation Success', description: 'Assessment created.', duration: 4,})
            setAssessmentName('');
        }else{
            api.error({message: 'Assessment Creation Failed', description: 'Api not responding...' + error, duration: 4,})
        }

    }

    const saveAnswer = async (answerId: string, answerValue: string | null, files: File[] | null) => {
        console.log(answerId, answerValue, files);
        // Find the current answer to get its policy_id
        const currentAnswer = answers.find(answer => answer.answer_id === answerId);
        const ans: AnswerUpdateRequest = { 
            answer_id: answerId, 
            answer_value: answerValue, 
            files: files,
            policy_id: currentAnswer?.policy_id || null
        };
        const success = await updateAnswerPermanently(ans);
        if (!success) {
            api.error({message: 'Answer Update Failed', description: 'Save Answer Failed!' + error, duration: 4,})
        }else {
            api.success({message: 'Answer Update Success', description: 'Answer updated.', duration: 4,})
        }
    };

    const clearAnswer = async (questionId: string, answerId: string) => {
        const success = await deleteAnswerPermanently(answerId);
        if (!success) {
            api.error({message: 'Answer Cleared Failed', description: 'Clear Answer Failed!' + error, duration: 4,})
        }else {
            // Clear both answer value, files, and policy assignment
            updateAnswerLocally(questionId, null, null, null);
            api.success({message: 'Answer Cleared Success', description: 'Answer Cleared.', duration: 4,})
        }
    }

    // const saveAssessment = async () => {
    //     const success = await saveAssessmentAnswers();
    //     if (!success) {
    //         api.error({message: 'Assessment Update Failed', description: 'Api not responding...' + error, duration: 4,})
    //     }else {
    //         api.success({message: 'Assessment Update Success', description: 'Assessment updated.', duration: 4,})
    //     }
    // }

    const deleteAssessmentAndAnswers = async () => {
        if (!selectedAssessment) {
            api.error({message: 'Invalid Assessment', description: 'Please select an assessment to delete!', duration: 4,});
            return;
        }

        // Use native browser confirm - guaranteed to work regardless of React version
        const confirmed = window.confirm('This action will delete the selected assessment and its answers with all uploaded files! Do you want to proceed?');

        if (confirmed) {
            const success = await deleteAssessment(selectedAssessment);
            if (!success) {
                api.error({message: 'Assessment Deletion Failed', description: 'Api not responding...' + error, duration: 4,});
            } else {
                setSelectedAssessment(undefined);
                removeAssessmentFromState(selectedAssessment);
                clearAnswers();
                api.success({message: 'Assessment Deletion Success', description: 'Assessment deleted.', duration: 4,});
            }
        } else {
            console.log('Deletion cancelled');
        }
    };

    const attachFilesToAnswer = (e: ChangeEvent<HTMLInputElement>, question_id: string) => {
        const files = e.target.files;
        if (files) {
            // Get the current answer value for this question
            const answer = answers.find(a => a.question_id === question_id);
            const currentValue = answer ? answer.answer_value : null;

            // Update the answer with both the current value and new files
            updateAnswerLocally(question_id, currentValue, Array.from(files));
        }
    };

    const downloadAnswerFilesAsZip = async (files: CustomFile[] | null) => {
        if (!files || files.length === 0 || files.some(file => !file.id)){
            api.error({message: 'Download Files Failed!', description: 'There are no files or file(s) id missing!' + error, duration: 4,})
            return;
        }
        const fileIds = files.map(file => file.id);
        console.log('fileIds: ' + fileIds);

        const success = await downloadZip(fileIds);
        if (!success) {
            api.error({message: 'Assessment Update Failed', description: 'Api not responding...' + error, duration: 4,})
        }else {
            api.success({message: 'Assessment Update Success', description: 'Assessment updated.', duration: 4,})
        }
    }

    const onPolicyChange = (questionId: string, policyId: string | null) => {
        // Update the local answer with the selected policy
        // Convert empty string to null for backend consistency
        const actualPolicyId = policyId === '' ? null : policyId;
        updateAnswerLocally(questionId, undefined, undefined, actualPolicyId);
    }

    const hideElements = () => {
        setShowElement(!showElement);
    }

    const clearFormFields = () => {
        setAssessmentName('');
        setCurrentFrameworkId('');
        setSelectedAssessment(undefined);
        setSelectedAssessmentType('');
        setassessmentDropdownIsDisabled(true);
    }

    return (
        <div>
            {/* Add the notification context holder at the top level */}
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" defaultSelectedKeys={['1.5']} defaultOpenKeys={['1.5']} items={MenuItems()}/>

                <div className={'page-content'} ref={exportToPdfRef} style={{ marginLeft: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <InfoTitle 
                            title="Assessment" 
                            infoContent={AssessmentsInfo}
                            className="page-title"
                        />
                        <span>
                            <button className={'assessment-button-small'} onClick={hideElements}>Print Mode</button>
                            <button className={'assessment-button-small'} onClick={()=>exportToPdf(exportToPdfRef.current, "assessment_report")}>Generate Report</button>
                        </span>
                    </div>
                        <div className={'framework-controls'} style={{ marginTop: '1rem' }}>
                            <Select className='standard-dropdown' onChange={onFrameworkChange} showSearch placeholder="Framework" filterOption={filterOption} options={framework_options} value={currentFrameworkId || undefined} />
                            <Select className='standard-dropdown' onChange={onAssessmentTypeChange} showSearch placeholder="Type" filterOption={filterOption} options={assessmentType_options} value={selectedAssessmentType || undefined} />
                            <Select className='standard-dropdown' onChange={onAssessmentChange} showSearch placeholder="Assessment" filterOption={filterOption} options={assessment_options} value={selectedAssessment} disabled={assessmentDropdownIsDisabled}/>
                            {showElement && <input className='standard-input' type="text" placeholder={'New Assessment Name'} value={assessmentName} onChange={(e) => setAssessmentName(e.target.value)} />}
                            {showElement && <div style={{ paddingBottom: '15px' }}>
                                <button className={'assessment-button'} onClick={onCreateAssessment}>Create Assessment</button>
                                {/*<button className={'assessment-button'} onClick={saveAssessment}>Save Assessment</button>*/}
                                <button className={'assessment-button'} onClick={deleteAssessmentAndAnswers} style={{backgroundColor:'#98D982'}}>Delete Assessment</button>
                                <button className={'assessment-button'} onClick={clearFormFields} style={{backgroundColor:'#ffa500'}}>Clear</button>
                            </div>}
                        </div>
                        {answers.map((answer: Answer, index) => (
                        <div className={'flex-row-wrap-space'} style={{ marginTop: '3rem', marginBottom:'5rem' }} key={answer.answer_id}>
                            <div className={'flex-column'} style={{ width: '50%' }}>
                                <h5 className={'page-title'}>
                                    <span style={{ color: 'grey' }}>Question {index + 1}: </span>
                                    [mandatory: <span style={answer.is_question_mandatory ? { color: 'red' } : { color: 'green' }}> {answer.is_question_mandatory ? 'YES' : 'NO'}</span>] |
                                    [completed: <span style={answer.answer_value ? { color: 'green' } : { color: 'red' }}>{answer.answer_value ? 'YES' : 'NO'}</span>] |
                                    [common in frameworks: <span style={{ color: 'grey' }}>{answer.framework_names}</span>]
                                </h5>
                                <p style={{ fontWeight: 'bold' }}>{answer.question_text}</p>
                                <div className={'flex-row-wrap-space'}>
                                    <label><input type="radio" name={answer.answer_id} value="yes" checked={answer.answer_value === 'yes'} onChange={(e) => updateAnswerLocally(answer.question_id, e.target.value)}/> Yes</label>
                                    <label><input type="radio" name={answer.answer_id} value="no" checked={answer.answer_value === 'no'} onChange={(e) => updateAnswerLocally(answer.question_id, e.target.value)}/> No</label>
                                    {answer.assessment_type?.toLowerCase() !== 'audit' && (
                                        <>
                                            <label><input type="radio" name={answer.answer_id} value="partially" checked={answer.answer_value === 'partially'} onChange={(e) => updateAnswerLocally(answer.question_id, e.target.value)}/> Partially</label>
                                            <label><input type="radio" name={answer.answer_id} value="n/a" checked={answer.answer_value === 'n/a'} onChange={(e) => updateAnswerLocally(answer.question_id, e.target.value)}/> N/A</label>
                                        </>
                                    )}
                                </div>
                                {answer.assessment_type?.toLowerCase() === 'conformity' && (
                                    <div style={{ marginTop: '2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', fontSize: '0.9em' }}>
                                            Assign Policy:
                                        </label>
                                        <Select
                                            style={{ width: '100%', maxWidth: '400px' }}
                                            placeholder="Select a policy"
                                            value={answer.policy_id || ''}
                                            onChange={(value) => onPolicyChange(answer.question_id, value)}
                                            options={[
                                                { value: '', label: 'No Policy' },
                                                ...policy_options
                                            ]}
                                            showSearch
                                            filterOption={(input, option) =>
                                                (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase())
                                            }
                                        />
                                        {answer.policy_title && (
                                            <p style={{ marginTop: '0.5rem', fontSize: '0.9em', color: '#666' }}>
                                                Currently assigned: {answer.policy_title}
                                            </p>
                                        )}
                                    </div>
                                )}
                                <p style={{paddingLeft:'1rem', marginTop:'3rem', marginBottom:'0'}}>{answer.files?.length} file(s) selected:</p>
                                <ul className={'upload-evidence-box'}>
                                    {answer.files?.map((file, index) => (
                                        <li key={index}>{file.name} {index !== (answer.files?.length ?? 0) - 1 ? <span> ,</span> : null}</li>
                                    ))}
                                </ul>
                            </div>
                            {showElement &&
                                <div className={'flex-column'} style={{ width: '30%' }}>
                                    <button className={'assessment-button'} style={{ marginBottom: '1rem' }} onClick={() => saveAnswer(answer.answer_id, answer.answer_value, answer.files)}>Save Answer</button>
                                    <button className={'assessment-button'} style={{ marginBottom: '1rem' }} onClick={() => clearAnswer(answer.question_id, answer.answer_id)}>Clear Answer</button>
                                    <label className={'assessment-button-file-upload'} style={{ marginBottom: '1rem' }}>Attach File(s) <input type="file" multiple onChange={(e) => {attachFilesToAnswer(e, answer.question_id)}} style={{display: 'none'}}/></label>
                                    { (answer.files?.length ?? 0) > 0 && answer.files?.some(file => !file.lastModified) ? (<button className={'assessment-button'} style={{ marginBottom: '1rem' }} onClick={() => downloadAnswerFilesAsZip(answer.files)}>Download File(s)</button>) : null}
                                </div>}
                        </div>
                        ))}
                </div>
            </div>
        </div>
    );
};

export default AssessmentsPage;
