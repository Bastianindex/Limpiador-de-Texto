/**
 * AI Sanitizer & Cleaner Engine
 * Removes messy AI artifacts, unneeded markdown symbols (**, //, ```, etc.),
 * AI chat preambles, comments, and noisy markers.
 */

export const DEFAULT_CLEANER_CONFIG = {
  removeAsterisks: true,        // Removes **bold** or *italic* raw asterisks
  removeSlashes: true,          // Removes // comments or stray slashes
  removeCodeFences: true,       // Removes ```markdown, ```, `inline` ticks
  removeAiPreamble: true,       // Removes "Claro, aquí tienes...", "Here is the..."
  removeSystemTags: true,       // Removes [AI Output], <response>, etc.
  removeHtmlComments: true,     // Removes <!-- comments -->
  cleanEscapes: true,           // Converts \* \_ \# to clean characters
  normalizeSpaces: true,        // Normalizes excess whitespace and empty lines
};

// Common AI conversational introductions to strip
const AI_PREAMBLES = [
  /^[\s\n]*(claro|por supuesto|aquí tienes|a continuación|aquí está|con gusto|seguro|ciertamente)[\s\S]*?:[\s\n]*/i,
  /^[\s\n]*(here is|certainly|sure thing|here's|below is|as an ai)[\s\S]*?:[\s\n]*/i,
  /^[\s\n]*(espero que te sirva|espero que esto ayude|si necesitas más cambios|déjame saber si necesitas)[\s\S]*$/i,
  /^[\s\n]*(hope this helps|let me know if you need|feel free to ask)[\s\S]*$/i,
];

/**
 * Sanitizes raw text / markdown by stripping AI symbols based on options
 * @param {string} text 
 * @param {object} options 
 * @returns {{ cleanedText: string, stats: { asterisksRemoved: number, slashesRemoved: number, fencesRemoved: number, tagsRemoved: number } }}
 */
export function cleanAiSymbols(text, options = DEFAULT_CLEANER_CONFIG) {
  if (!text || typeof text !== 'string') {
    return { cleanedText: '', stats: { asterisksRemoved: 0, slashesRemoved: 0, fencesRemoved: 0, tagsRemoved: 0 } };
  }

  const opts = { ...DEFAULT_CLEANER_CONFIG, ...options };
  let result = text;
  let asterisksCount = 0;
  let slashesCount = 0;
  let fencesCount = 0;
  let tagsCount = 0;

  // 1. Remove HTML comments
  if (opts.removeHtmlComments) {
    result = result.replace(/<!--[\s\S]*?-->/g, '');
  }

  // 2. Remove AI Preambles and Postambles
  if (opts.removeAiPreamble) {
    for (const pattern of AI_PREAMBLES) {
      result = result.replace(pattern, '');
    }
  }

  // 3. Remove System tags like [Prompt], [Respuesta], <response>, [AI]
  if (opts.removeSystemTags) {
    const tagMatches = result.match(/\[(AI|Respuesta|Output|Prompt|Instrucción|Documento|Plantilla|Nota)[\s\S]*?\]/gi);
    if (tagMatches) tagsCount += tagMatches.length;
    result = result.replace(/\[(AI|Respuesta|Output|Prompt|Instrucción|Documento|Plantilla|Nota)[\s\S]*?\]/gi, '');
    result = result.replace(/<\/?(response|output|ai|thought|prompt)[^>]*>/gi, '');
  }

  // 4. Remove code fences and backticks (```markdown, ```, `code`)
  if (opts.removeCodeFences) {
    const fenceMatches = result.match(/```[a-zA-Z]*\n?/g);
    if (fenceMatches) fencesCount += fenceMatches.length;
    result = result.replace(/```[a-zA-Z]*\n?/g, '');
    result = result.replace(/```/g, '');
    result = result.replace(/`([^`]+)`/g, '$1'); // turn `word` into word
    result = result.replace(/`/g, ''); // stray backticks
  }

  // 5. Remove slashes (// comments at start of line or embedded // not part of http://)
  if (opts.removeSlashes) {
    const slashMatches = result.match(/(?<!https?:)\/\/[^\n]*/g);
    if (slashMatches) slashesCount += slashMatches.length;
    
    // Remove lines that start with // or clean trailing // comments
    result = result.replace(/^[\t ]*\/\/[^\n]*\n?/gm, '');
    result = result.replace(/(?<!https?:)\/\/[^\n]*/g, '');
  }

  // 6. Clean raw asterisks and markdown bold/italic syntax (**, *, __, _)
  if (opts.removeAsterisks) {
    // Count **
    const astMatches = result.match(/\*\*|__/g);
    if (astMatches) asterisksCount += astMatches.length;

    // Convert **bold** -> bold
    result = result.replace(/\*\*([^*]+)\*\*/g, '$1');
    result = result.replace(/__([^_]+)__/g, '$1');

    // Convert *italic* -> italic (ensure it's not a bullet point like * item)
    result = result.replace(/(?<=\w)\*([^*]+)\*(?=\w)/g, '$1');
    result = result.replace(/(?<=\s)\*([^\s*][^*]*[^\s*])\*(?=\s|[.,;:!?])/g, '$1');

    // Clean stray double asterisks
    result = result.replace(/\*\*/g, '');
    result = result.replace(/__/g, '');
  }

  // 7. Clean escape characters like \*, \_, \[, \], \\
  if (opts.cleanEscapes) {
    result = result.replace(/\\([*_[\]()#+\-.!\\/])/g, '$1');
  }

  // 8. Normalize spaces and line breaks
  if (opts.normalizeSpaces) {
    // Replace 3+ consecutive line breaks with 2 line breaks
    result = result.replace(/\n{3,}/g, '\n\n');
    // Remove trailing spaces on lines
    result = result.replace(/[ \t]+$/gm, '');
    result = result.trim();
  }

  return {
    cleanedText: result,
    stats: {
      asterisksRemoved: asterisksCount,
      slashesRemoved: slashesCount,
      fencesRemoved: fencesCount,
      tagsRemoved: tagsCount,
    }
  };
}

/**
 * Parses markdown/plain text into structured blocks (Headings, Paragraphs, Lists, Tables)
 * @param {string} text 
 * @returns {Array<{ type: 'heading'|'paragraph'|'list'|'table', level?: number, content: string, items?: string[], rows?: string[][] }>}
 */
export function parseCleanBlocks(text) {
  if (!text) return [];

  const lines = text.split(/\r?\n/);
  const blocks = [];
  let currentList = null;
  let currentTable = null;
  let currentParagraph = [];

  const flushParagraph = () => {
    if (currentParagraph.length > 0) {
      const content = currentParagraph.join(' ').trim();
      if (content) {
        blocks.push({ type: 'paragraph', content });
      }
      currentParagraph = [];
    }
  };

  const flushList = () => {
    if (currentList && currentList.items.length > 0) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  const flushTable = () => {
    if (currentTable && currentTable.rows.length > 0) {
      blocks.push(currentTable);
      currentTable = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      flushTable();
      continue;
    }

    // Check Heading (# Heading 1, ## Heading 2, etc.)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      flushTable();
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        content: headingMatch[2].trim(),
      });
      continue;
    }

    // Check Table line (| col 1 | col 2 |)
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushParagraph();
      flushList();

      // Check if it's separator row (|---|---|)
      if (/^\|[\s\-:|]+\|$/.test(trimmed)) {
        continue; // skip markdown divider row
      }

      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map(cell => cell.trim());

      if (!currentTable) {
        currentTable = { type: 'table', rows: [cells] };
      } else {
        currentTable.rows.push(cells);
      }
      continue;
    } else {
      flushTable();
    }

    // Check List item (- item, * item, 1. item)
    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    const numberedMatch = trimmed.match(/^(\d+)[.)]\s+(.+)$/);

    if (bulletMatch || numberedMatch) {
      flushParagraph();
      const isOrdered = !!numberedMatch;
      const itemContent = bulletMatch ? bulletMatch[1] : numberedMatch[2];

      if (!currentList || currentList.ordered !== isOrdered) {
        flushList();
        currentList = {
          type: 'list',
          ordered: isOrdered,
          items: [itemContent.trim()],
        };
      } else {
        currentList.items.push(itemContent.trim());
      }
      continue;
    } else {
      flushList();
    }

    // Otherwise it's regular paragraph text
    currentParagraph.push(trimmed);
  }

  flushParagraph();
  flushList();
  flushTable();

  return blocks;
}
