import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse"); // no .default

export const extractTextFromPDF = async (buffer) => {
  try {
    // pdf-parse misreads small pooled Buffers ("bad XRef entry"), so pass a copy
    const dataBuffer = new Uint8Array(buffer);
    const data = await pdf(dataBuffer);

    return {
      text: data.text,
      numPages: data.numpages,
      info: data.info,
    };
  } catch (error) {
    console.error("PDF parsing error:", error);
    throw error;
  }
};