import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType
} from 'docx';
import { saveAs } from 'file-saver';
import { parseCleanBlocks, cleanAiSymbols } from './aiCleaner';

/**
 * Builds and downloads a pristine Microsoft Word (.docx) file from structured content
 * @param {Array<object>|string} contentBlocks - Array of structured blocks or markdown/plain string
 * @param {object} metadata - Document title, author, filename, etc.
 * @param {object} cleanerOptions - Settings for AI symbol sanitization
 * @returns {Promise<Blob>}
 */
export async function generateAndDownloadDocx(
  contentBlocks,
  metadata = {},
  cleanerOptions = {}
) {
  let blocks = [];

  // If passed raw string / markdown, clean and parse it into blocks
  if (typeof contentBlocks === 'string') {
    const { cleanedText } = cleanAiSymbols(contentBlocks, cleanerOptions);
    blocks = parseCleanBlocks(cleanedText);
  } else if (Array.isArray(contentBlocks)) {
    blocks = contentBlocks;
  }

  const docElements = [];

  // Add Document Header / Title if provided in metadata
  if (metadata.title) {
    docElements.push(
      new Paragraph({
        text: metadata.title,
        heading: HeadingLevel.TITLE,
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 200 },
      })
    );
  }

  // Iterate over parsed blocks and construct docx elements
  for (const block of blocks) {
    // 1. Headings
    if (block.type === 'heading') {
      let level = HeadingLevel.HEADING_1;
      if (block.level === 2) level = HeadingLevel.HEADING_2;
      else if (block.level === 3) level = HeadingLevel.HEADING_3;
      else if (block.level >= 4) level = HeadingLevel.HEADING_4;

      docElements.push(
        new Paragraph({
          text: block.content,
          heading: level,
          spacing: { before: 280, after: 120 },
        })
      );
    }

    // 2. Paragraphs
    else if (block.type === 'paragraph') {
      const text = block.content || block.text || '';
      if (text) {
        docElements.push(
          new Paragraph({
            children: [
              new TextRun({
                text: text,
                size: 23, // 11.5pt
                font: 'Calibri',
              }),
            ],
            spacing: { before: 100, after: 140, line: 276 }, // 1.15 line spacing
          })
        );
      }
    }

    // 3. Lists (Bulleted or Numbered)
    else if (block.type === 'list') {
      const items = block.items || [];
      items.forEach((itemText, idx) => {
        docElements.push(
          new Paragraph({
            children: [
              new TextRun({
                text: block.ordered ? `${idx + 1}.  ${itemText}` : `•  ${itemText}`,
                size: 23,
                font: 'Calibri',
              }),
            ],
            indent: { left: 400 },
            spacing: { before: 60, after: 60 },
          })
        );
      });
      // Add slight spacing after list
      docElements.push(
        new Paragraph({
          text: '',
          spacing: { after: 100 },
        })
      );
    }

    // 4. Tables
    else if (block.type === 'table') {
      const rows = block.rows || [];
      if (rows.length > 0) {
        const tableRows = rows.map((rowCells, rIdx) => {
          const isHeader = rIdx === 0;
          return new TableRow({
            children: rowCells.map(cellText => {
              return new TableCell({
                children: [
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: cellText,
                        bold: isHeader,
                        size: isHeader ? 22 : 21,
                        color: isHeader ? 'FFFFFF' : '1A1A1A',
                        font: 'Calibri',
                      }),
                    ],
                    alignment: isHeader ? AlignmentType.CENTER : AlignmentType.LEFT,
                  }),
                ],
                shading: {
                  fill: isHeader ? '2B4C7E' : (rIdx % 2 === 1 ? 'F4F7FB' : 'FFFFFF'),
                  type: ShadingType.CLEAR,
                },
                margins: {
                  top: 120,
                  bottom: 120,
                  left: 140,
                  right: 140,
                },
              });
            }),
          });
        });

        const table = new Table({
          rows: tableRows,
          width: {
            size: 100,
            type: WidthType.PERCENTAGE,
          },
        });

        docElements.push(table);
        // Spacing after table
        docElements.push(
          new Paragraph({
            text: '',
            spacing: { before: 150, after: 150 },
          })
        );
      }
    }
  }

  // Create Document with modern styling
  const doc = new Document({
    title: metadata.title || 'Documento Rellenado',
    description: 'Documento Word generado automáticamente por DocxFlow sin artefactos de IA',
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 23,
            color: '2D3748',
          },
          paragraph: {
            spacing: { line: 276 },
          },
        },
        heading1: {
          run: {
            font: 'Calibri',
            size: 32, // 16pt
            bold: true,
            color: '1E3A8A', // Deep Indigo/Navy
          },
        },
        heading2: {
          run: {
            font: 'Calibri',
            size: 28, // 14pt
            bold: true,
            color: '2563EB', // Royal Blue
          },
        },
        heading3: {
          run: {
            font: 'Calibri',
            size: 24, // 12pt
            bold: true,
            color: '3B82F6',
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              bottom: 1440,
              left: 1440,
              right: 1440,
            },
          },
        },
        children: docElements.length > 0 ? docElements : [
          new Paragraph({ text: 'Documento vacío' })
        ],
      },
    ],
  });

  // Generate Blob
  const blob = await Packer.toBlob(doc);
  const filename = metadata.filename || `Documento_Final_${new Date().toISOString().slice(0, 10)}.docx`;
  
  // Download automatically
  saveAs(blob, filename);

  return blob;
}
