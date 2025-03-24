// import React from 'react';

import HeaderBar from "../components/HeaderBar.tsx";
import {Menu, Select, SelectProps} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import {useState} from "react";

const AssessmentPage = () => {

    const [assessmentName, setAssessmentName] = useState<string>('');



    const options: SelectProps['options'] = [];

        options.push(
            {value: '1', label: 'ISO27001'},
            {value: '2', label: 'CRA'},
            {value: '3', label: 'GDPR'},
        );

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
                    <div className={'flex-column'}>
                        <h5 className={'page-title'}><span style={{color:'lightgray'}}>Framework: </span>ISO27001</h5>
                        <div className={'flex-row-wrap-space'} style={{ justifyContent:'flex-start' }}>
                            <Select style={{ width: '325px', marginLeft: '1rem', marginRight:'1rem', marginBottom:'1rem', height:'35px' }} onChange={handleChange} showSearch placeholder="Select a Framework" filterOption={filterOption} options={options} />
                            <input className={'assessment-input'} type="text" id="assessment_name" placeholder={'Assessment Name'} value={assessmentName} onChange={(e) => setAssessmentName(e.target.value)} required />
                            <div>
                                <button className={'assessment-button'}>Save Assessment</button>
                                <button className={'assessment-button'}>Generate Report</button>
                                <button className={'assessment-button'} style={{backgroundColor:'darkred'}}>Delete Assessment</button>
                            </div>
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
