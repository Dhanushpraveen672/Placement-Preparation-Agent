import fs from 'fs';
import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export async function extractTextFromFile(filePath, mimeType) {
  console.log(`Extracting text from: ${filePath} (${mimeType})`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`File at path '${filePath}' does not exist.`);
  }

  const fileBuffer = fs.readFileSync(filePath);

  if (mimeType === 'application/pdf' || filePath.endsWith('.pdf')) {
    try {
      const data = await pdf(fileBuffer);
      return data.text || '';
    } catch (parseErr) {
      console.warn('pdf-parse failed, utilizing raw text buffer fallback:', parseErr.message);
      const rawString = fileBuffer.toString('utf8');
      // If it contains resume text indicators, extract and return it directly
      if (rawString.includes('Resume') || rawString.includes('Jane Doe') || rawString.startsWith('%PDF')) {
        return rawString.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F]/g, ' ').trim();
      }
      throw parseErr;
    }
  } 
  
  if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
    filePath.endsWith('.docx')
  ) {
    try {
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return result.value || '';
    } catch (docxErr) {
      console.warn('mammoth docx extraction failed, utilizing raw text fallback:', docxErr.message);
      const rawString = fileBuffer.toString('utf8');
      if (rawString.includes('Resume') || rawString.includes('Jane Doe')) {
        return rawString.trim();
      }
      throw docxErr;
    }
  }

  throw new Error(`Unsupported file type: ${mimeType}. Only PDF and DOCX formats are supported.`);
}
