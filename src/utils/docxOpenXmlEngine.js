import JSZip from 'jszip';
import { cleanAiSymbols } from './aiCleaner';

/**
 * OpenXML Engine for 100% Exact DOCX Template Preservation and In-Place Injection
 */

const XMLNS = {
  w: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing',
  a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
  pic: 'http://schemas.openxmlformats.org/drawingml/2006/picture'
};

/**
 * Parses an uploaded .docx ArrayBuffer directly at the OpenXML level,
 * extracting images (logos), exact styling, headers, footers, and editable section nodes.
 * @param {ArrayBuffer} arrayBuffer 
 * @returns {Promise<{ zip: JSZip, docXml: Document, sections: Array<any>, metadata: object, mediaImages: object }>}
 */
export async function parseDocxOpenXml(arrayBuffer) {
  const zip = await JSZip.loadAsync(arrayBuffer);

  // 1. Read word/document.xml
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('El archivo no parece ser un documento Word válido (falta word/document.xml).');
  }

  const docXmlText = await docXmlFile.async('text');
  const parser = new DOMParser();
  const docXml = parser.parseFromString(docXmlText, 'application/xml');

  // 2. Extract media images (logos, headers, graphics) as data URLs
  const mediaImages = {};
  const mediaFolder = zip.folder('word/media');
  if (mediaFolder) {
    const mediaFiles = Object.keys(zip.files).filter(path => path.startsWith('word/media/'));
    for (const path of mediaFiles) {
      const file = zip.file(path);
      if (file) {
        const ext = path.split('.').pop().toLowerCase();
        const mimeType = ext === 'png' ? 'image/png' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';
        const base64 = await file.async('base64');
        const filename = path.replace('word/media/', '');
        mediaImages[filename] = `data:${mimeType};base64,${base64}`;
      }
    }
  }

  // 3. Extract structure, headings (Roman, Decimal, Titles), and paragraphs
  const paragraphs = Array.from(docXml.getElementsByTagNameNS(XMLNS.w, 'p'));
  const sections = [];
  let currentSection = null;

  // Regex patterns for academic/professional templates like INACAP
  const romanHeadingRegex = /^[\s\n]*([IVXLCDM]+\.)\s+(.+)$/i; // e.g. "I. Introducción", "II. Identificación del Problema"
  const decimalHeadingRegex = /^[\s\n]*(\d+(\.\d+)+)\s+(.+)$/; // e.g. "2.1 Actualización...", "2.1.1 Descripción...", "2.1.1.1 Antecedentes..."
  const singleNumberHeadingRegex = /^[\s\n]*(\d+\.)\s+(.+)$/; // e.g. "1. Introducción"
  const coverMetadataRegex = /^(Asignatura|Sección|Académico guía|Integrantes del equipo|Fecha de entrega|FORMULACIÓN DEL PROYECTO|Nombre o título)[\s:]*(.*)$/i;

  const metadataFields = {
    tituloProyecto: '',
    asignatura: '',
    seccion: '',
    academico: '',
    integrantes: '',
    fechaEntrega: ''
  };

  paragraphs.forEach((p, pIndex) => {
    // Extract full text of paragraph
    const textNodes = Array.from(p.getElementsByTagNameNS(XMLNS.w, 't'));
    const fullText = textNodes.map(t => t.textContent).join('').trim();

    if (!fullText) return;

    // Check if it's metadata from Portada
    if (/FORMULACIÓN DEL PROYECTO/i.test(fullText)) {
      metadataFields.tipoInforme = fullText;
      return;
    }
    if (/Nombre o título del proyecto/i.test(fullText)) {
      metadataFields.tituloProyectoPlaceholder = fullText;
      return;
    }
    if (/^Asignatura[\s:]*(.*)$/i.test(fullText)) {
      metadataFields.asignatura = fullText.replace(/^Asignatura[\s:]*/i, '').trim();
      return;
    }
    if (/^Sección[\s:]*(.*)$/i.test(fullText)) {
      metadataFields.seccion = fullText.replace(/^Sección[\s:]*/i, '').trim();
      return;
    }
    if (/^Académico guía[\s:]*(.*)$/i.test(fullText)) {
      metadataFields.academico = fullText.replace(/^Académico guía[\s:]*/i, '').trim();
      return;
    }
    if (/^Integrantes del equipo[\s:]*(.*)$/i.test(fullText)) {
      metadataFields.integrantes = fullText.replace(/^Integrantes del equipo[\s:]*/i, '').trim();
      return;
    }
    if (/^Fecha de entrega[\s:]*(.*)$/i.test(fullText)) {
      metadataFields.fechaEntrega = fullText.replace(/^Fecha de entrega[\s:]*/i, '').trim();
      return;
    }

    // Check if it's Roman Heading: "I. Introducción", "II. Identificación del Problema"
    const romanMatch = fullText.match(romanHeadingRegex);
    if (romanMatch) {
      if (currentSection) sections.push(currentSection);
      currentSection = {
        id: `sec_${sections.length + 1}`,
        numbering: romanMatch[1],
        title: romanMatch[2].trim(),
        fullHeading: fullText,
        level: 1,
        pIndex: pIndex,
        paragraphs: [],
        instruction: '',
        filledContent: ''
      };
      return;
    }

    // Check if it's Decimal Heading: "2.1", "2.1.1", "2.1.1.1", etc.
    const decimalMatch = fullText.match(decimalHeadingRegex);
    if (decimalMatch) {
      if (currentSection) sections.push(currentSection);
      const dotsCount = (decimalMatch[1].match(/\./g) || []).length;
      currentSection = {
        id: `sec_${sections.length + 1}`,
        numbering: decimalMatch[1],
        title: decimalMatch[3].trim(),
        fullHeading: fullText,
        level: dotsCount + 1,
        pIndex: pIndex,
        paragraphs: [],
        instruction: '',
        filledContent: ''
      };
      return;
    }

    // Check if it's Single Number Heading: "1. Introducción"
    const singleMatch = fullText.match(singleNumberHeadingRegex);
    if (singleMatch) {
      if (currentSection) sections.push(currentSection);
      currentSection = {
        id: `sec_${sections.length + 1}`,
        numbering: singleMatch[1],
        title: singleMatch[2].trim(),
        fullHeading: fullText,
        level: 1,
        pIndex: pIndex,
        paragraphs: [],
        instruction: '',
        filledContent: ''
      };
      return;
    }

    // If we are inside a section, capture the paragraph (which is often instructional text)
    if (currentSection) {
      currentSection.paragraphs.push(fullText);
      // If it looks like an instruction (e.g. "Presentación de la temática desarrollada...", "En una página...")
      if (!currentSection.instruction && fullText.length > 20) {
        currentSection.instruction = fullText;
      }
    } else {
      // Preface paragraph (before section I)
      if (!sections.find(s => s.id === 'sec_0')) {
        currentSection = {
          id: 'sec_0',
          numbering: '',
          title: 'Portada / Preliminares',
          fullHeading: 'Portada / Preliminares',
          level: 0,
          pIndex: pIndex,
          paragraphs: [fullText],
          instruction: '',
          filledContent: ''
        };
      } else {
        const sec0 = sections.find(s => s.id === 'sec_0');
        if (sec0) sec0.paragraphs.push(fullText);
      }
    }
  });

  if (currentSection && !sections.find(s => s.id === currentSection.id)) {
    sections.push(currentSection);
  }

  return {
    zip,
    docXml,
    docXmlText,
    sections,
    metadata: metadataFields,
    mediaImages
  };
}

/**
 * Injects user filled content & metadata directly into the OpenXML DOM of the original DOCX,
 * preserving 100% of the original document styles, headers, footers, logos, tables, and formatting.
 * @param {JSZip} zip 
 * @param {Document} docXml 
 * @param {Array<object>} sections - Array of sections with filledContent
 * @param {object} metadata - Portada fields (tituloProyecto, academico, integrantes, etc.)
 * @param {object} cleanerConfig - AI cleaner configuration
 * @returns {Promise<Blob>}
 */
export async function injectAndSaveDocx(zip, docXml, sections, metadata = {}, cleanerConfig = {}) {
  // Clone docXml to avoid modifying source in place incorrectly
  const serializer = new XMLSerializer();
  const xmlString = serializer.serializeToString(docXml);
  const parser = new DOMParser();
  const workingDoc = parser.parseFromString(xmlString, 'application/xml');

  const paragraphs = Array.from(workingDoc.getElementsByTagNameNS(XMLNS.w, 'p'));

  // 1. Inject Portada / Metadata
  paragraphs.forEach(p => {
    const textNodes = Array.from(p.getElementsByTagNameNS(XMLNS.w, 't'));
    const fullText = textNodes.map(t => t.textContent).join('');

    if (/Nombre o título del proyecto/i.test(fullText) && metadata.tituloProyecto) {
      replaceParagraphText(p, metadata.tituloProyecto, workingDoc);
    }
    if (/^Asignatura[\s:]*/i.test(fullText) && metadata.asignatura) {
      replaceParagraphText(p, `Asignatura: ${metadata.asignatura}`, workingDoc);
    }
    if (/^Sección[\s:]*/i.test(fullText) && metadata.seccion) {
      replaceParagraphText(p, `Sección: ${metadata.seccion}`, workingDoc);
    }
    if (/^Académico guía[\s:]*/i.test(fullText) && metadata.academico) {
      replaceParagraphText(p, `Académico guía: ${metadata.academico}`, workingDoc);
    }
    if (/^Integrantes del equipo[\s:]*/i.test(fullText) && metadata.integrantes) {
      replaceParagraphText(p, `Integrantes del equipo: ${metadata.integrantes}`, workingDoc);
    }
    if (/^Fecha de entrega[\s:]*/i.test(fullText) && metadata.fechaEntrega) {
      replaceParagraphText(p, `Fecha de entrega: ${metadata.fechaEntrega}`, workingDoc);
    }
  });

  // 2. Inject Section Filled Contents
  // Map sections by fullHeading or numbering+title
  const filledMap = new Map();
  sections.forEach(sec => {
    const cleaned = cleanAiSymbols(sec.filledContent || '', cleanerConfig).cleanedText;
    if (cleaned.trim()) {
      filledMap.set(sec.fullHeading.trim().toLowerCase(), cleaned.trim());
      filledMap.set(`${sec.numbering} ${sec.title}`.trim().toLowerCase(), cleaned.trim());
      filledMap.set(sec.title.trim().toLowerCase(), cleaned.trim());
    }
  });

  // Iterate over paragraphs to find headings and insert content immediately below them
  let currentTargetHeading = null;
  let targetFilledText = null;

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    const textNodes = Array.from(p.getElementsByTagNameNS(XMLNS.w, 't'));
    const fullText = textNodes.map(t => t.textContent).join('').trim();

    if (!fullText) continue;

    // Check if this paragraph is a known heading
    const normalized = fullText.toLowerCase();
    let matchedText = null;

    for (const [key, val] of filledMap.entries()) {
      if (normalized === key || normalized.startsWith(key)) {
        matchedText = val;
        break;
      }
    }

    if (matchedText) {
      currentTargetHeading = fullText;
      targetFilledText = matchedText;

      // Check the next paragraph: if it's the template's instructional text, replace it;
      // otherwise, insert fresh paragraphs
      const nextP = paragraphs[i + 1];
      if (nextP) {
        const nextText = Array.from(nextP.getElementsByTagNameNS(XMLNS.w, 't')).map(t => t.textContent).join('').trim();
        // If next is not another heading, replace it with the filled text
        const isNextHeading = /^([IVXLCDM]+\.|\d+(\.\d+)*)\s+/i.test(nextText);
        if (!isNextHeading) {
          // Split filled text into paragraphs
          const splitParagraphs = targetFilledText.split(/\n\s*\n|\r?\n/);
          if (splitParagraphs.length > 0) {
            replaceParagraphText(nextP, splitParagraphs[0], workingDoc);

            // If multiple paragraphs, create sibling paragraphs
            let insertAfterNode = nextP;
            for (let j = 1; j < splitParagraphs.length; j++) {
              const paraText = splitParagraphs[j].trim();
              if (paraText) {
                const newP = nextP.cloneNode(true);
                replaceParagraphText(newP, paraText, workingDoc);
                insertAfterNode.parentNode.insertBefore(newP, insertAfterNode.nextSibling);
                insertAfterNode = newP;
              }
            }
          }
        }
      }
    }
  }

  // 3. Serialize updated XML back to the ZIP
  const updatedDocXmlText = serializer.serializeToString(workingDoc);
  zip.file('word/document.xml', updatedDocXmlText);

  // 4. Generate the pristine updated .docx Blob
  const outputBlob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  return outputBlob;
}

/**
 * Helper to replace all text runs within a <w:p> while preserving run properties (<w:rPr>)
 */
function replaceParagraphText(pNode, newText, doc) {
  const runs = Array.from(pNode.getElementsByTagNameNS(XMLNS.w, 'r'));
  if (runs.length > 0) {
    const firstRun = runs[0];
    const tNodes = Array.from(firstRun.getElementsByTagNameNS(XMLNS.w, 't'));

    if (tNodes.length > 0) {
      tNodes[0].textContent = newText;
      // Remove any extra t nodes in first run
      for (let i = 1; i < tNodes.length; i++) {
        tNodes[i].parentNode.removeChild(tNodes[i]);
      }
    } else {
      const newT = doc.createElementNS(XMLNS.w, 'w:t');
      newT.textContent = newText;
      firstRun.appendChild(newT);
    }

    // Remove remaining runs to avoid duplicate leftover text
    for (let i = 1; i < runs.length; i++) {
      runs[i].parentNode.removeChild(runs[i]);
    }
  } else {
    // If no runs exist, create one
    const newR = doc.createElementNS(XMLNS.w, 'w:r');
    const newT = doc.createElementNS(XMLNS.w, 'w:t');
    newT.textContent = newText;
    newR.appendChild(newT);
    pNode.appendChild(newR);
  }
}
