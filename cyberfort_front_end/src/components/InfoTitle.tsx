import React, { useState } from 'react';
import { InfoCircleOutlined } from '@ant-design/icons';
import InfoModal from './InfoModal';

interface InfoTitleProps {
    title: string;
    infoContent: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}

const InfoTitle: React.FC<InfoTitleProps> = ({ title, infoContent, className = 'page-title', style }) => {
    const [isModalVisible, setIsModalVisible] = useState(false);

    const showModal = () => {
        setIsModalVisible(true);
    };

    const hideModal = () => {
        setIsModalVisible(false);
    };

    return (
        <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', ...style }}>
                <h3 className={className} style={{ margin: 0 }}>
                    {title}
                </h3>
                <InfoCircleOutlined 
                    onClick={showModal}
                    style={{ 
                        color: '#5b9bd5', 
                        fontSize: '16px', 
                        cursor: 'pointer',
                        transition: 'color 0.2s ease',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#4a8bc2'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#5b9bd5'}
                />
            </div>
            <InfoModal
                visible={isModalVisible}
                onClose={hideModal}
                title={`${title} - How to Use`}
                content={infoContent}
            />
        </>
    );
};

export default InfoTitle;