import jsPDF from 'jspdf';
import { Product } from '../store/useProductStore';

/**
 * Exports all products to a structured PDF with modern styling
 * @param products - Array of products to export
 * @param filename - Name of the output PDF file (without extension)
 * @returns Promise that resolves when PDF is generated
 */
export const exportProductsToPdf = async (products: Product[], filename: string = 'products-report'): Promise<void> => {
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

        // Helper function to parse SBOM if it's JSON
        const parseSbom = (sbom: string | undefined): any => {
            if (!sbom) return null;
            try {
                return JSON.parse(sbom);
            } catch {
                return sbom; // Return as string if not JSON
            }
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
        pdf.text('Products Report', pageWidth / 2, currentY + 20, { align: 'center' });
        
        currentY += 40;
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, currentY, { align: 'center' });
        pdf.text(`Total Products: ${products.length}`, pageWidth / 2, currentY + 10, { align: 'center' });

        currentY += 30;

        // Process each product
        for (let i = 0; i < products.length; i++) {
            const product = products[i];
            
            // Start each product on a new page
            pdf.addPage();
            currentY = margin;

            // Product header
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(91, 155, 213); // Blue color
            currentY = addWrappedText(`${product.product_name} v${product.product_version}`, margin, currentY, contentWidth, 16);
            currentY += 5;

            // Add separator line
            pdf.setDrawColor(91, 155, 213);
            pdf.line(margin, currentY, pageWidth - margin, currentY);
            currentY += 10;

            // Reset text color
            pdf.setTextColor(0, 0, 0);

            // Product details in two columns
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
            leftY = addWrappedText(product.product_status || 'N/A', leftColumnX + 25, leftY, columnWidth - 25);
            leftY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Type:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(product.product_type || 'N/A', leftColumnX + 25, leftY, columnWidth - 25);
            leftY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('License:', leftColumnX, leftY);
            pdf.setFont('helvetica', 'normal');
            leftY = addWrappedText(product.license_model || 'N/A', leftColumnX + 25, leftY, columnWidth - 25);
            leftY += 5;

            // Right column
            pdf.setFont('helvetica', 'bold');
            pdf.text('Economic Operator:', rightColumnX, rightY);
            pdf.setFont('helvetica', 'normal');
            rightY = addWrappedText(product.economic_operator || 'N/A', rightColumnX + 40, rightY, columnWidth - 40);
            rightY += 5;

            pdf.setFont('helvetica', 'bold');
            pdf.text('Justification:', rightColumnX, rightY);
            pdf.setFont('helvetica', 'normal');
            rightY = addWrappedText(product.justification || 'N/A', rightColumnX + 30, rightY, columnWidth - 30);
            rightY += 5;

            currentY = Math.max(leftY, rightY) + 5;

            // Description
            pdf.setFont('helvetica', 'bold');
            pdf.text('Description:', margin, currentY);
            pdf.setFont('helvetica', 'normal');
            currentY = addWrappedText(product.description || 'N/A', margin, currentY + 5, contentWidth);
            currentY += 5;

            // Criticality
            if (product.criticality) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Criticality:', margin, currentY);
                pdf.setFont('helvetica', 'normal');
                currentY = addWrappedText(product.criticality, margin, currentY + 5, contentWidth);
                currentY += 5;
            }

            // SBOM Section
            if (product.sbom) {
                pdf.setFont('helvetica', 'bold');
                pdf.text('Software Bill of Materials (SBOM):', margin, currentY);
                currentY += 7;

                const parsedSbom = parseSbom(product.sbom);
                
                if (typeof parsedSbom === 'object' && parsedSbom !== null) {
                    // Handle JSON SBOM
                    pdf.setFont('helvetica', 'normal');
                    pdf.setFontSize(9);
                    
                    // Extract key information from JSON SBOM
                    if (parsedSbom.name) {
                        currentY = addWrappedText(`Name: ${parsedSbom.name}`, margin + 5, currentY, contentWidth - 5, 9);
                    }
                    if (parsedSbom.version) {
                        currentY = addWrappedText(`Version: ${parsedSbom.version}`, margin + 5, currentY, contentWidth - 5, 9);
                    }
                    if (parsedSbom.supplier) {
                        currentY = addWrappedText(`Supplier: ${JSON.stringify(parsedSbom.supplier)}`, margin + 5, currentY, contentWidth - 5, 9);
                    }
                    if (parsedSbom.components && Array.isArray(parsedSbom.components)) {
                        currentY = addWrappedText(`Components: ${parsedSbom.components.length} items`, margin + 5, currentY, contentWidth - 5, 9);
                        
                        // Show first few components
                        const maxComponents = Math.min(3, parsedSbom.components.length);
                        for (let j = 0; j < maxComponents; j++) {
                            const component = parsedSbom.components[j];
                            if (component.name) {
                                currentY = addWrappedText(`  • ${component.name}${component.version ? ` (${component.version})` : ''}`, margin + 10, currentY, contentWidth - 10, 9);
                            }
                        }
                        if (parsedSbom.components.length > maxComponents) {
                            currentY = addWrappedText(`  ... and ${parsedSbom.components.length - maxComponents} more components`, margin + 10, currentY, contentWidth - 10, 9);
                        }
                    }
                    
                    // Add other relevant JSON fields
                    Object.keys(parsedSbom).forEach(key => {
                        if (!['name', 'version', 'supplier', 'components'].includes(key) && typeof parsedSbom[key] === 'string') {
                            currentY = addWrappedText(`${key}: ${parsedSbom[key]}`, margin + 5, currentY, contentWidth - 5, 9);
                        }
                    });
                } else {
                    // Handle plain text SBOM
                    pdf.setFont('helvetica', 'normal');
                    pdf.setFontSize(9);
                    currentY = addWrappedText(product.sbom, margin + 5, currentY, contentWidth - 5, 9);
                }
                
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
            pdf.text('CyberFort Products Report', margin, pageHeight - 10);
        }

        pdf.save(`${filename}.pdf`);
    } catch (error) {
        console.error('Error generating products PDF:', error);
        throw error;
    }
};