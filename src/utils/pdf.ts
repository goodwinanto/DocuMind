import * as pdfjsLib from 'pdfjs-dist';

// Note: Use matching worker version. Since pdfjs-dist 4.x, workerSrc is typically .mjs
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText;
  } catch (err) {
    console.error("PDF Extraction error:", err);
    throw new Error("Failed to extract PDF text");
  }
}

export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      let encoded = reader.result as string;
      // Strip off the data:application/pdf;base64, part
      encoded = encoded.replace(/^data:application\/pdf;base64,/, '');
      resolve(encoded);
    };
    reader.onerror = error => reject(error);
  });
}
