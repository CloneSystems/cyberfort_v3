import jsPDF from 'jspdf';
import { Risk, RiskSeverity } from '../store/useRiskStore';

/**
 * Exports all risks to a structured PDF with modern styling
 * @param risks - Array of risks to export
 * @param riskSeverities - Array of risk severities for GUID resolution
 * @param filename - Name of the output PDF file (without extension)
 * @returns Promise that resolves when PDF is generated
 */
export const exportRisksToPdf = async (risks: Risk[], riskSeverities: RiskSeverity[], filename: string = 'risks-report'): Promise<void> => {
    try {
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - (margin * 2);
        let currentY = margin;

        // Helper function to resolve GUID to severity name
        const getSeverityName = (severityId: string): string => {
            const severity = riskSeverities.find(s => s.id === severityId);
            return severity ? severity.risk_severity_name : 'N/A';
        };

        // Helper function to add a new page if needed
        const checkPageBreak = (requiredHeight: number) => {
            if (currentY + requiredHeight > pageHeight - margin) {
                pdf.addPage();
                currentY = margin;
                return true;
            }
            return false;
        };

        // Helper function to add text with word wrapping and automatic page breaks
        const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize: number = 10): number => {
            pdf.setFontSize(fontSize);
            const lines = pdf.splitTextToSize(text, maxWidth);
            const lineHeight = fontSize * 0.4; // Better line height calculation
            let currentLineY = y;
            
            for (let i = 0; i < lines.length; i++) {
                // Check if we need a new page for this line
                if (currentLineY + lineHeight > pageHeight - margin) {
                    pdf.addPage();
                    currentLineY = margin;
                    // Update the global currentY to track the position after page break
                    currentY = currentLineY;
                }
                
                pdf.text(lines[i], x, currentLineY);
                currentLineY += lineHeight;
            }
            
            // Update the global currentY variable
            currentY = currentLineY;
            return currentLineY;
        };

        // Helper function to add simple text with page break checking
        const addText = (text: string, x: number, y: number, fontSize: number = 10): number => {
            const lineHeight = fontSize * 0.4;
            if (y + lineHeight > pageHeight - margin) {
                pdf.addPage();
                y = margin;
                currentY = y;
            }
            pdf.setFontSize(fontSize);
            pdf.text(text, x, y);
            currentY = y + lineHeight;
            return currentY;
        };

        // Add title page
        pdf.setFontSize(24);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Risk Assessment Report', pageWidth / 2, currentY + 20, { align: 'center' });
        
        currentY += 40;
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, currentY, { align: 'center' });
        pdf.text(`Total Risks: ${risks.length}`, pageWidth / 2, currentY + 10, { align: 'center' });

        currentY += 30;

        // Process each risk
        for (let i = 0; i < risks.length; i++) {
            const risk = risks[i];
            
            // Start each risk on a new page
            pdf.addPage();
            currentY = margin;

            // Risk header
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(204, 0, 0); // Red color for risks
            currentY = addWrappedText(risk.risk_category_name, margin, currentY, contentWidth, 16);
            currentY += 5;

            // Add separator line
            pdf.setDrawColor(204, 0, 0);
            pdf.line(margin, currentY, pageWidth - margin, currentY);
            currentY += 10;

            // Reset text color
            pdf.setTextColor(0, 0, 0);

            // Risk details in two columns
            const leftColumnX = margin;
            const rightColumnX = pageWidth / 2 + 10;
            const columnWidth = (contentWidth - 20) / 2;
            let leftY = currentY;
            let rightY = currentY;

            // Left column
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Product Type:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(risk.product_type || 'N/A', leftColumnX + 30, leftY, columnWidth - 30);
            leftY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Severity:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(risk.risk_severity || 'N/A', leftColumnX + 30, leftY, columnWidth - 30);
            leftY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Status:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(risk.risk_status || 'N/A', leftColumnX + 30, leftY, columnWidth - 30);
            leftY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Likelihood:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(getSeverityName(risk.likelihood), leftColumnX + 30, leftY, columnWidth - 30);
            leftY += 5;

            // Right column
            pdf.setFont('helvetica', 'bold');
            pdf.text('Residual Risk:', rightColumnX, rightY);
            pdf.setFont('helvetica', 'normal');
            rightY = addWrappedText(getSeverityName(risk.residual_risk), rightColumnX + 30, rightY, columnWidth - 30);
            rightY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Created:', rightColumnX, rightY);
            pdf.setFont('helvetica', 'normal');
            const createdDate = new Date(risk.created_at).toLocaleDateString();
            rightY = addWrappedText(createdDate, rightColumnX + 30, rightY, columnWidth - 30);
            rightY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Updated:', rightColumnX, rightY);
            pdf.setFont('helvetica', 'normal');
            const updatedDate = new Date(risk.updated_at).toLocaleDateString();
            rightY = addWrappedText(updatedDate, rightColumnX + 30, rightY, columnWidth - 30);
            rightY += 5;

            currentY = Math.max(leftY, rightY) + 5;

            // Risk Description
            if (risk.risk_category_description) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Description:', margin, currentY);
                pdf.setFont('helvetica', 'normal');
                currentY = addWrappedText(risk.risk_category_description, margin, currentY + 5, contentWidth);
                currentY += 5;
            }

            // Potential Impact
            if (risk.risk_potential_impact) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Potential Impact:', margin, currentY);
                pdf.setFont('helvetica', 'normal');
                currentY = addWrappedText(risk.risk_potential_impact, margin, currentY + 5, contentWidth);
                currentY += 5;
            }

            // Risk Controls
            if (risk.risk_control) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Risk Controls:', margin, currentY);
                pdf.setFont('helvetica', 'normal');
                currentY = addWrappedText(risk.risk_control, margin, currentY + 5, contentWidth);
                currentY += 5;
            }
        }

        // Add footer to all pages
        const totalPages = pdf.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            pdf.setPage(i);
            pdf.setFontSize(8);
            pdf.setTextColor(128, 128, 128);
            pdf.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
            pdf.text('CyberFort Risk Assessment Report', margin, pageHeight - 10);
        }

        pdf.save(`${filename}.pdf`);
    } catch (error) {
        console.error('Error generating risks PDF:', error);
        throw error;
    }
};