// import React from 'react';

import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, SelectProps} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {useEffect, useState} from "react";
import useFrameworksStore from "../store/useFrameworksStore.ts";

const AssessmentPage = () => {

    //Global State
    const {fetchFrameworks, frameworks} = useFrameworksStore();

    //Local State
    const [assessmentName, setAssessmentName] = useState<string>('');

    //Constants
    const options = frameworks.map(framework => ({
        value:framework.id,
        label: framework.name
    }))

    //On Component Mount
    useEffect(() => {
        fetchFrameworks();
    }, []);

    //Component Functions
    const filterOption: SelectProps['filterOption'] = (input, option) =>
        (option?.label ?? '').toString().toLowerCase().includes(input.toLowerCase());


    const handleChange = (value: string[]) => {
        console.log(`selected ${value}`);
    };

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" defaultSelectedKeys={['1.2']} defaultOpenKeys={['1.2']} items={MenuItems()}/>
                <div className={'page-content'}>
                    <h3 className={'page-title'}>Assessment</h3>
                        <div className={'framework-controls'} style={{ marginTop: '1rem' }}>
                            <Select className={'framework-dropdown'} onChange={handleChange} showSearch placeholder="Framework" filterOption={filterOption} options={options} />
                            <Select className={'framework-dropdown'} onChange={handleChange} showSearch placeholder="Assessment in Progress" filterOption={filterOption} options={options} />
                            <input className={'assessment-input'} type="text" placeholder={'New Assessment Name'} value={assessmentName} onChange={(e) => setAssessmentName(e.target.value)} />
                            <div>
                                <button className={'assessment-button'}>Create Assessment</button>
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
