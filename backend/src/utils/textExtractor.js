const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extract plain text from a file buffer based on its MIME type
 * @param {Buffer} buffer - File buffer
 * @param {string} mimeType - File MIME type
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromBuffer(buffer, mimeType) {
  if (!buffer || buffer.length === 0) {
    throw new Error('Empty file buffer provided');
  }

  // 1. Plain Text File (.txt)
  if (mimeType === 'text/plain' || mimeType.startsWith('text/')) {
    return buffer.toString('utf8');
  }

  // 2. PDF File (.pdf)
  if (mimeType === 'application/pdf') {
    try {
      const data = await pdfParse(buffer);
      if (!data.text) {
        throw new Error('No text content found in PDF');
      }
      return data.text;
    } catch (err) {
      console.error('PDF parsing error:', err.message);
      throw new Error(`Failed to extract text from PDF: ${err.message}`);
    }
  }

  // 3. Word Document (.docx)
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword'
  ) {
    try {
      const result = await mammoth.extractRawText({ buffer: buffer });
      if (!result.value) {
        throw new Error('No text content found in DOCX');
      }
      return result.value;
    } catch (err) {
      console.error('DOCX parsing error:', err.message);
      throw new Error(`Failed to extract text from DOCX: ${err.message}`);
    }
  }

  throw new Error(`Unsupported file type: ${mimeType}. Only PDF, DOCX, and TXT are supported.`);
}

module.exports = {
  extractTextFromBuffer
};
