const fs = require('fs');
const path = require('path');

class PDFGenerator {
  static generatePackagePDF(packageData) {
    // For now, let's create a simple HTML template that can be converted to PDF
    // In a production environment, you would use a proper PDF library like puppeteer or jsPDF

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${packageData.name} - Travel Package Details</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
              line-height: 1.6;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #333;
              padding-bottom: 20px;
            }
            .title {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 10px;
            }
            .location {
              font-size: 18px;
              color: #666;
              margin-bottom: 20px;
            }
            .section {
              margin-bottom: 25px;
            }
            .section-title {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 10px;
              color: #333;
            }
            .description {
              background: #f9f9f9;
              padding: 15px;
              border-radius: 5px;
              margin-bottom: 15px;
            }
            .highlights {
              list-style: none;
              padding: 0;
            }
            .highlights li {
              background: #e8f4f8;
              margin: 5px 0;
              padding: 8px 12px;
              border-radius: 4px;
              border-left: 4px solid #007bff;
            }
            .inclusions {
              list-style: none;
              padding: 0;
            }
            .inclusions li {
              background: #e8f5e8;
              margin: 5px 0;
              padding: 8px 12px;
              border-radius: 4px;
              border-left: 4px solid #28a745;
            }
            .qr-section {
              text-align: center;
              margin-top: 30px;
              padding: 20px;
              background: #f8f9fa;
              border-radius: 8px;
            }
            .qr-placeholder {
              width: 100px;
              height: 100px;
              background: #ddd;
              margin: 0 auto 10px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 8px;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 12px;
              color: #666;
              border-top: 1px solid #ddd;
              padding-top: 15px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">Travel Package Details</div>
            <div class="package-name">${packageData.name}</div>
            <div class="location">${packageData.location}</div>
          </div>

          <div class="section">
            <div class="section-title">Description</div>
            <div class="description">${packageData.description}</div>
          </div>

          <div class="section">
            <div class="section-title">Duration & Cost</div>
            <p><strong>Duration Options:</strong> ${packageData.durationOptions.join(', ')}</p>
            <p><strong>Base Cost:</strong> ₹${packageData.baseCost}</p>
          </div>

          ${packageData.highlights && packageData.highlights.length > 0 ? `
          <div class="section">
            <div class="section-title">Highlights</div>
            <ul class="highlights">
              ${packageData.highlights.map(highlight => `<li>${highlight}</li>`).join('')}
            </ul>
          </div>
          ` : ''}

          ${packageData.inclusions && packageData.inclusions.length > 0 ? `
          <div class="section">
            <div class="section-title">Inclusions</div>
            <ul class="inclusions">
              ${packageData.inclusions.map(inclusion => `<li>${inclusion}</li>`).join('')}
            </ul>
          </div>
          ` : ''}

          <div class="qr-section">
            <div class="qr-placeholder">
              QR Code
            </div>
            <p>Scan QR to view online details</p>
            <small>Link: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/packages/${packageData._id}</small>
          </div>

          <div class="footer">
            Generated on: ${new Date().toLocaleDateString()} | Travel Planner 2.0
          </div>
        </body>
      </html>
    `;

    return htmlContent;
  }

  static async generatePackagePDFBuffer(packageData) {
    // For now, return HTML content as a simple buffer
    // In production, you would use puppeteer to convert HTML to PDF
    const htmlContent = this.generatePackagePDF(packageData);
    return Buffer.from(htmlContent, 'utf8');
  }
}

module.exports = PDFGenerator;
