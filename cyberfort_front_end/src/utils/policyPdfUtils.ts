import jsPDF from 'jspdf';
import { Policy } from '../store/usePolicyStore';

/**
 * Exports all policies to a structured PDF with modern styling
 * @param policies - Array of policies to export
 * @param filename - Name of the output PDF file (without extension)
 * @returns Promise that resolves when PDF is generated
 */
export const exportPoliciesToPdf = async (policies: Policy[], filename: string = 'policies-report'): Promise<void> => {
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
        pdf.text('Policies Report', pageWidth / 2, currentY + 20, { align: 'center' });
        
        currentY += 40;
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, currentY, { align: 'center' });
        pdf.text(`Total Policies: ${policies.length}`, pageWidth / 2, currentY + 10, { align: 'center' });

        currentY += 30;

        // Process each policy
        for (let i = 0; i < policies.length; i++) {
            const policy = policies[i];
            
            // Start each policy on a new page
            pdf.addPage();
            currentY = margin;

            // Policy header
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(91, 155, 213); // Blue color
            currentY = addWrappedText(policy.title, margin, currentY, contentWidth, 16);
            currentY += 5;

            // Add separator line
            pdf.setDrawColor(91, 155, 213);
            pdf.line(margin, currentY, pageWidth - margin, currentY);
            currentY += 10;

            // Reset text color
            pdf.setTextColor(0, 0, 0);

            // Policy details in two columns
            const leftColumnX = margin;
            const rightColumnX = pageWidth / 2 + 10;
            const columnWidth = (contentWidth - 20) / 2;
            let leftY = currentY;
            let rightY = currentY;

            // Left column
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'bold');
            pdf.text('Status:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(policy.status || 'N/A', leftColumnX + 25, leftY, columnWidth - 25);
            leftY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Owner:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(policy.owner || 'N/A', leftColumnX + 25, leftY, columnWidth - 25);
            leftY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Company:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(policy.company_name || 'N/A', leftColumnX + 25, leftY, columnWidth - 25);
            leftY += 5;

            // Right column
            pdf.setFont('helvetica', 'bold');
            pdf.text('Created:', rightColumnX, rightY);
            pdf.setFont('helvetica', 'normal');
            const createdDate = new Date(policy.created_at).toLocaleDateString();
            rightY = addWrappedText(createdDate, rightColumnX + 25, rightY, columnWidth - 25);
            rightY += 5;

            // Frameworks (if any)
            if (policy.frameworks && policy.frameworks.length > 0) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Frameworks:', rightColumnX, rightY);
                pdf.setFont('helvetica', 'normal');
                const frameworksText = policy.frameworks.join(', ');
                rightY = addWrappedText(frameworksText, rightColumnX + 30, rightY, columnWidth - 30);
                rightY += 5;
            }

            // Objectives (if any)
            if (policy.objectives && policy.objectives.length > 0) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Objectives:', rightColumnX, rightY);
                pdf.setFont('helvetica', 'normal');
                const objectivesText = policy.objectives.join(', ');
                rightY = addWrappedText(objectivesText, rightColumnX + 30, rightY, columnWidth - 30);
                rightY += 5;
            }

            currentY = Math.max(leftY, rightY) + 5;

            // Policy Body
            if (policy.body) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Policy Body:', margin, currentY);
                currentY += 7;

                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(9);
                currentY = addWrappedText(policy.body, margin + 5, currentY, contentWidth - 5, 9);
                
                pdf.setFontSize(10); // Reset font size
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
            pdf.text('CyberFort Policies Report', margin, pageHeight - 10);
        }

        pdf.save(`${filename}.pdf`);
    } catch (error) {
        console.error('Error generating policies PDF:', error);
        throw error;
    }
};