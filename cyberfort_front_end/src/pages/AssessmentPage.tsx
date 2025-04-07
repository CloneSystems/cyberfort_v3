// import React from 'react';

import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, notification, Select, SelectProps} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {useEffect, useState} from "react";
import useFrameworksStore from "../store/useFrameworksStore.ts";
import useAssessmentsStore, {FrameworkAndUser} from "../store/useAssessmentsStore.ts";
import useUserStore from "../store/useUserStore.ts";

const AssessmentPage = () => {

    //Global State
    const {fetchFrameworks, frameworks} = useFrameworksStore();
    const {fetchAssessmentsForFrameworkAndUser, assessments, createAssessment, error} = useAssessmentsStore();
    const {fetchCurrentUser, current_user} = useUserStore();

    //Local State
    const [api, contextHolder] = notification.useNotification();
    const [assessmentName, setAssessmentName] = useState<string>('');
    const [assessmentDropdownIsDisabled, setassessmentDropdownIsDisabled] = useState<boolean>(true);
    const [currentFrameworkId, setCurrentFrameworkId] = useState<string>('');
    const [currentAssessmentId, setCurrentAssessmentId] = useState<string>('');

    //Constants
    const framework_options = frameworks.map(framework => ({
        value:framework.id,
        label: framework.name
    }));

    const assessment_option = assessments.map(assessment => ({
        value:assessment.id,
        label: assessment.name
    }));

    //On Component Mount
    useEffect(() => {
        fetchCurrentUser();
        fetchFrameworks();
    }, []);

    useEffect(() => {
        if (!currentFrameworkId || currentFrameworkId.length === 0 || !assessments || assessments.length === 0) {
            setassessmentDropdownIsDisabled(true);
        } else {
            setassessmentDropdownIsDisabled(false);
        }
    }, [currentFrameworkId, assessments]);

    //Component Functions
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());


    const onAssessmentChange = (value: string) => {
        console.log(`selected ${value}`);
        setCurrentAssessmentId(value);
    };

    const onFrameworkChange = async (value: string) => {
        // console.log(`framework id : ${value}`);
        setCurrentFrameworkId(value);
        const request: FrameworkAndUser = {
            framework_id: value,
            user_id: current_user.id,
        }
        await fetchAssessmentsForFrameworkAndUser(request);
    }

    const onCreateAssessment = async () => {
        if (!assessmentName || assessmentName.trim() === '' || !currentFrameworkId || currentFrameworkId.trim() === '' || !current_user || !current_user.id || current_user.id.trim() === '') {
            api.error({message: 'Invalid Assessment Name', description: 'Assessment must include Name, Framework and User!', duration: 4,})
            return;
        }
        const newAssessment = {
            name: assessmentName,
            framework_id: currentFrameworkId,
            user_id: current_user.id,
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

    return (
        <div>
            {/* Add the notification context holder at the top level */}
            {contextHolder}
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" defaultSelectedKeys={['1.2']} defaultOpenKeys={['1.2']} items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Assessment</h3>
                        <div className={'framework-controls'} style={{ marginTop: '1rem' }}>
                            <Select className={'framework-dropdown'} onChange={onFrameworkChange} showSearch placeholder="Framework" filterOption={filterOption} options={framework_options} />
                            <Select className={'framework-dropdown'} onChange={onAssessmentChange} showSearch placeholder="Assessment" filterOption={filterOption} options={assessment_option} disabled={assessmentDropdownIsDisabled}/>
                            <input className={'assessment-input'} type="text" placeholder={'New Assessment Name'} value={assessmentName} onChange={(e) => setAssessmentName(e.target.value)} />
                            <div>
                                <button className={'assessment-button'} onClick={onCreateAssessment}>Create Assessment</button>
                                <button className={'assessment-button'}>Save Assessment</button>
                                <button className={'assessment-button'}>Generate Report</button>
                                <button className={'assessment-button'} style={{backgroundColor:'darkred'}}>Delete Assessment</button>
                            </div>
                        </div>
                    {
                        Array.from({ length: 5 }, (_, index) => (
                            <div key={index} className={'flex-row-wrap-space'} style={{ marginTop: '3rem' }}>
                                <div className={'flex-column'} style={{ width: '50%' }}>
                                    <h5 className={'page-title'}>
                                        <span style={{ color: 'grey' }}>Question {index + 1}: </span>
                                        [mandatory: <span style={{ color: 'red' }}> YES</span>] |
                                        [completed: <span style={{ color: 'green' }}>YES</span>] |
                                        [common in frameworks: <span style={{ color: 'red' }}>ISO27001, GDPR</span>]
                                    </h5>
                                    <p>Does your organisation have a documented security policy?</p>
                                    <div className={'flex-row-wrap-space'}>
                                        <label><input type="radio" name={`question_answer_${index}`} value="yes"/> Yes</label>
                                        <label><input type="radio" name={`question_answer_${index}`} value="no"/> No</label>
                                        <label><input type="radio" name={`question_answer_${index}`} value="partially"/> Partially</label>
                                        <label><input type="radio" name={`question_answer_${index}`} value="n/a"/> N/A</label>
                                    </div>
                                </div>
                                <div className={'flex-column'} style={{ width: '30%' }}>
                                    <button className={'assessment-button'} style={{ marginBottom: '1rem' }}>Save Answer</button>
                                    <button className={'assessment-button'} style={{backgroundColor:'darkred'}}>Upload Evidence</button>
                                </div>
                            </div>
                        ))
                    }
                </div>
            </div>
        </div>
    );
};

export default AssessmentPage;
