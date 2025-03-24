import React, { useState } from 'react';
import HeaderBar from "../components/HeaderBar.tsx";
import {Menu} from "antd";
import {MenuItems} from "../constants/menuItems.tsx";
import { Select, Space } from 'antd';

// Types
interface Question {
    id: string;
    text: string;
    mandatory: boolean;
}

// interface Framework {
//     id: string;
//     name: string;
//     questions: Question[];
// }

const ManageFrameworks: React.FC = () => {

    // State
    const [newFrameworkName, setNewFrameworkName] = useState<string>('');
    const [newQuestionText, setNewQuestionText] = useState<string>('');

    const [questions, setQuestions] = useState<Question[]>([])
    const [count, setCount] = useState<number>(0)

    const options = [
        {
            value: 'ISO 27001',
            label: 'ISO 27001',
            id: 1
        },
        {
            value: 'CRA',
            label: 'CRA',
            id: 2
        },
        {
            value: 'GDPR',
            label: 'GDPR',
            id: 3
        },
    ];

    const handleChange = (value: string[]) => {
        // Create an array of just the IDs
        const selectedIds = value.map(val => {
            const option = options.find(option => option.value === val);
            return option?.id;
        }).filter(Boolean); // Remove any null values

        console.log("Selected option IDs:", selectedIds);
        return selectedIds;
    };

    const addNewQuestion = () => {
        setCount(count + 1)
        const newQuestion = {
            id: count.toString(),
            text: newQuestionText,
            mandatory: false
        }
        setQuestions([newQuestion, ...questions])
    }

    const removeQuestion = (id: string) => {
        setQuestions(questions.filter(question => question.id !== id))
    }

    const changeQuestionsMandatoryStatus = (id: string) => {
        const updatedQuestions = questions.map(question => {
            if (question.id === id) {
                return {
                    ...question,
                    mandatory: !question.mandatory
                };
            }
            return question;
        });

        setQuestions(updatedQuestions);
    }

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const csvData = event.target?.result as string;
            if (!csvData) return;

            // Parse CSV data
            const lines = csvData.split('\n');
            // Skip header line (assuming first line is header with "questions")
            const newQuestions: Question[] = [];

            // Start from index 1 to skip header
            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (line) {
                    // Each line represents a question text
                    setCount(prevCount => prevCount + 1);
                    newQuestions.push({
                        id: (count + i - 1).toString(), // Use count + index for unique IDs
                        text: line,
                        mandatory: false
                    });
                }
            }

            // Update questions state with the new questions from CSV
            setQuestions(prevQuestions => [...prevQuestions, ...newQuestions]);
        };

        //-When the read operation is complete, the `reader`'s `onload` event will fire
        reader.readAsText(file);
        // Reset the file input so the same file can be uploaded again if needed
        e.target.value = '';
    };

    return (
        <div>
            <HeaderBar />
            <div className={'page-parent'}>
                <Menu style={{ width: 256 }} mode="inline" defaultSelectedKeys={['1.2']} defaultOpenKeys={['1.2']} items={MenuItems()}/>
                <div className="page-content">
                    <h1 className="framework-title">Manage Frameworks</h1>

                    {/* Framework management section */}
                    <div className="framework-controls">
                        <input type="text" className="framework-input" placeholder="name" value={newFrameworkName} onChange={(e) => setNewFrameworkName(e.target.value)}/>
                        <button className="add-button" onClick={()=>console.log('')}>Add New Framework</button>
                    </div>

                    <div className="framework-controls">
                        <Select mode="multiple" style={{ width: '20%', height: '40px' }} placeholder="select a framework" onChange={handleChange} options={options} optionRender={(option) => (<Space>{option.data.label}</Space>)}/>
                        <button className="add-button" onClick={()=>console.log('')}>Save Questions</button>
                        <button className="delete-button" onClick={()=>console.log('')}>Delete Framework</button>
                    </div>

                    {/* Question management section */}
                    <div className="question-controls" style={{ marginTop: '5rem' }}>
                        <input type="text" className="question-input" placeholder="question" value={newQuestionText} onChange={(e) => setNewQuestionText(e.target.value)}/>
                        <button className="add-button" onClick={addNewQuestion}>Add Question</button>
                        <label className="upload-button">Upload Questions(*.csv)
                            <input type="file" accept=".csv" className="hidden-input" onChange={(e)=>handleFileUpload(e)}/>
                        </label>

                    </div>

                    {/* Questions list */}
                    <div className="questions-list">
                        {questions.map((question) => (
                            <div key={question.id} className="question-item">
                                <p className="question-text">{question.text}</p>
                                <div className="question-options">
                                    <span className="mandatory-label">mandatory</span>
                                    <input type="checkbox" checked={question.mandatory} onChange={() => changeQuestionsMandatoryStatus(question.id)} className="mandatory-checkbox"/>
                                    <button className="delete-button" onClick={() => removeQuestion(question.id)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageFrameworks;
