import mammoth from 'mammoth';

/**
 * Parses an uploaded .docx ArrayBuffer or File into structured AST sections
 * @param {ArrayBuffer} arrayBuffer 
 * @returns {Promise<{ html: string, text: string, structure: Array<any>, placeholders: string[] }>}
 */
export async function parseDocxStructure(arrayBuffer) {
  try {
    // Mammoth converts .docx to semantic HTML preserving headings, lists, tables, and bold/italics
    const options = {
      styleMap: [
        "p[style-name='Heading 1'] => h1:fresh",
        "p[style-name='Heading 2'] => h2:fresh",
        "p[style-name='Heading 3'] => h3:fresh",
        "p[style-name='Title'] => h1:fresh",
        "p[style-name='Subtitle'] => h2:fresh",
      ]
    };

    const result = await mammoth.convertToHtml({ arrayBuffer }, options);
    const html = result.value;
    const rawTextResult = await mammoth.extractRawText({ arrayBuffer });
    const rawText = rawTextResult.value;

    // Parse HTML into a DOM to extract structured elements
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const structure = [];
    const placeholders = new Set();

    // Regex for typical Word template placeholders e.g., [CLIENTE], {{FECHA}}, <PROYECTO>, [[TITULO]]
    const placeholderRegex = /(\{\{[\w\s_-]+\}\}|\[\[[\w\s_-]+\]\]|\[[A-Z0-9_\s]{2,}\]|<[A-Z0-9_\s]{2,}>)/g;

    const findPlaceholdersInText = (text) => {
      if (!text) return;
      const matches = text.match(placeholderRegex);
      if (matches) {
        matches.forEach(m => placeholders.add(m));
      }
    };

    let currentSection = {
      id: 'section_0',
      title: 'Encabezado General / Introducción',
      level: 1,
      elements: []
    };

    // Iterate through top-level elements in body
    Array.from(doc.body.children).forEach((el, index) => {
      const tagName = el.tagName.toLowerCase();
      const textContent = el.textContent.trim();

      findPlaceholdersInText(textContent);

      // Check if it's a heading
      if (/^h[1-6]$/.test(tagName)) {
        const level = parseInt(tagName.replace('h', ''), 10);
        
        // If current section has elements, push it and start a new one
        if (currentSection.elements.length > 0 || currentSection.id !== 'section_0') {
          structure.push(currentSection);
        }

        currentSection = {
          id: `section_${structure.length + 1}`,
          title: textContent || `Sección ${structure.length + 1}`,
          level: level,
          elements: []
        };
        return;
      }

      // Check if it's a table
      if (tagName === 'table') {
        const rows = [];
        Array.from(el.querySelectorAll('tr')).forEach(tr => {
          const rowData = [];
          Array.from(tr.querySelectorAll('th, td')).forEach(cell => {
            const cellText = cell.textContent.trim();
            findPlaceholdersInText(cellText);
            rowData.push(cellText);
          });
          if (rowData.length > 0) {
            rows.push(rowData);
          }
        });

        if (rows.length > 0) {
          currentSection.elements.push({
            id: `elem_${index}`,
            type: 'table',
            rows: rows,
            html: el.outerHTML
          });
        }
        return;
      }

      // Check if it's a list (ul or ol)
      if (tagName === 'ul' || tagName === 'ol') {
        const items = [];
        Array.from(el.querySelectorAll('li')).forEach(li => {
          const itemText = li.textContent.trim();
          findPlaceholdersInText(itemText);
          if (itemText) items.push(itemText);
        });

        if (items.length > 0) {
          currentSection.elements.push({
            id: `elem_${index}`,
            type: 'list',
            ordered: tagName === 'ol',
            items: items,
            html: el.outerHTML
          });
        }
        return;
      }

      // Default: Paragraph
      if (textContent) {
        currentSection.elements.push({
          id: `elem_${index}`,
          type: 'paragraph',
          text: textContent,
          html: el.outerHTML
        });
      }
    });

    if (currentSection.elements.length > 0 || structure.length === 0) {
      structure.push(currentSection);
    }

    return {
      html,
      text: rawText,
      structure,
      placeholders: Array.from(placeholders),
    };
  } catch (error) {
    console.error('Error al analizar archivo .docx:', error);
    throw new Error('No se pudo leer la estructura del archivo Word (.docx). Asegúrate de que no esté protegido por contraseña o corrupto.');
  }
}
