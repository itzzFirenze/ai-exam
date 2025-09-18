const { createWorker } = require('tesseract.js');
const { Poppler } = require('node-poppler');
const pdf = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const os = require('os');

let worker = null;

// Initialize Tesseract (only when needed for OCR fallback)
const getTesseractWorker = async () => {
   if (!worker) {
      worker = await createWorker('eng');
   }
   return worker;
};

// Direct PDF text extraction using pdf-parse
const extractTextDirectly = async (pdfPath) => {
   try {
      const pdfBuffer = fs.readFileSync(pdfPath);
      const data = await pdf(pdfBuffer);
      return data.text;
   } catch (error) {
      console.error('Direct PDF extraction failed:', error);
      return null;
   }
};

// OCR fallback for image-based PDFs
const extractTextFromPdfUsingOCR = async (pdfPath) => {
   let extractedText = '';
   const tempImageDir = path.join(os.tmpdir(), `pdf_images_${Date.now()}`);
   const poppler = new Poppler();

   try {
      if (!fs.existsSync(pdfPath)) {
         throw new Error(`PDF file not found: ${pdfPath}`);
      }

      // Create temporary directory for images
      fs.mkdirSync(tempImageDir, { recursive: true });

      // Convert PDF pages to images
      const imageOutputPath = path.join(tempImageDir, 'page');
      const options = {
         firstPageToConvert: 1,
         lastPageToConvert: -1,
         pngFile: true
      };

      console.log(`Converting PDF pages to images in: ${tempImageDir}`);
      await poppler.pdfToCairo(pdfPath, imageOutputPath, options);

      // Get the list of generated image files
      const imageFiles = fs.readdirSync(tempImageDir)
         .filter(f => f.startsWith('page-') && f.endsWith('.png'))
         .sort((a, b) => {
            // Extract page numbers for proper sorting
            const getPageNum = (filename) => {
               const match = filename.match(/page-(\d+)\.png/);
               return match ? parseInt(match[1]) : 0;
            };
            return getPageNum(a) - getPageNum(b);
         });

      if (imageFiles.length === 0) {
         throw new Error('No images were generated from the PDF. PDF might be empty or corrupted.');
      }

      console.log(`Generated ${imageFiles.length} image(s) from PDF`);
      const workerInstance = await getTesseractWorker();

      // Process each image with Tesseract.js
      for (const imageFile of imageFiles) {
         const imagePath = path.join(tempImageDir, imageFile);
         console.log(`Recognizing text from: ${imagePath}`);

         try {
            const { data: { text } } = await workerInstance.recognize(imagePath);
            extractedText += text + '\n\n';
         } catch (ocrError) {
            console.error(`OCR failed for ${imageFile}:`, ocrError.message);
         }
      }

      if (!extractedText.trim()) {
         throw new Error('No text could be extracted from any PDF pages');
      }

      return extractedText.trim();
   } catch (error) {
      console.error('OCR Service Error during PDF processing:', error);
      throw new Error(`Failed to extract text from PDF using OCR: ${error.message}`);
   } finally {
      // Clean up temporary image directory
      if (fs.existsSync(tempImageDir)) {
         fs.rmSync(tempImageDir, { recursive: true, force: true });
         console.log(`Cleaned up temporary directory: ${tempImageDir}`);
      }
   }
};

// Main function that tries direct extraction first, then OCR fallback
const extractTextFromPdf = async (pdfPath) => {
   console.log('Starting PDF text extraction...');
   
   try {
      // First, try direct PDF text extraction
      console.log('Attempting direct PDF text extraction...');
      const directText = await extractTextDirectly(pdfPath);
      
      // Check if we got meaningful text (not just whitespace)
      if (directText && directText.trim().length > 50) {
         console.log(`Direct extraction successful. Extracted ${directText.length} characters.`);
         return directText.trim();
      }
      
      console.log('Direct extraction returned insufficient text. Falling back to OCR...');
      
      // Fallback to OCR if direct extraction fails or returns minimal text
      const ocrText = await extractTextFromPdfUsingOCR(pdfPath);
      console.log(`OCR extraction completed. Extracted ${ocrText.length} characters.`);
      return ocrText;
      
   } catch (error) {
      console.error('PDF text extraction failed:', error);
      throw new Error(`Failed to extract text from PDF: ${error.message}`);
   }
};

// Clean up worker when the process exits
process.on('exit', async () => {
   if (worker) {
      console.log('Terminating Tesseract worker on process exit...');
      await worker.terminate();
   }
});

process.on('SIGINT', async () => {
   if (worker) {
      console.log('Terminating Tesseract worker on SIGINT...');
      await worker.terminate();
   }
   process.exit(0);
});

process.on('SIGTERM', async () => {
   if (worker) {
      console.log('Terminating Tesseract worker on SIGTERM...');
      await worker.terminate();
   }
   process.exit(0);
});

module.exports = { extractTextFromPdf };