import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { saveAs } from 'file-saver';
import Header from './components/Header';
import DocxUploader from './components/DocxUploader';
import MarkdownInput from './components/MarkdownInput';
import DocumentViewer from './components/DocumentViewer';
import CleanerSettingsModal from './components/CleanerSettingsModal';
import { parseDocxOpenXml, injectAndSaveDocx } from './utils/docxOpenXmlEngine';
import { cleanAiSymbols, parseCleanBlocks, DEFAULT_CLEANER_CONFIG } from './utils/aiCleaner';
import { INACAP_SAMPLE_METADATA, INACAP_SAMPLE_SECTIONS, SAMPLE_AI_MARKDOWN } from './utils/templateSamples';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Template OpenXML State
  const [templateFile, setTemplateFile] = useState(null);
  const [originalZip, setOriginalZip] = useState(null);
  const [docXml, setDocXml] = useState(null);
  const [sections, setSections] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [mediaImages, setMediaImages] = useState({});
  const [isLoadingDocx, setIsLoadingDocx] = useState(false);

  // Markdown & AI Cleaner State
  const [rawMarkdown, setRawMarkdown] = useState('');
  const [cleanerConfig, setCleanerConfig] = useState(DEFAULT_CLEANER_CONFIG);
  const [isCleanerModalOpen, setIsCleanerModalOpen] = useState(false);

  // Output State
  const [filename, setFilename] = useState('Documento_INACAP_Final.docx');
  const [isGenerating, setIsGenerating] = useState(false);

  // Sanitized Markdown & Stats
  const { cleanedText, stats } = useMemo(() => {
    if (!rawMarkdown) {
      return {
        cleanedText: '',
        stats: { asterisksRemoved: 0, slashesRemoved: 0, fencesRemoved: 0, tagsRemoved: 0 }
      };
    }
    return cleanAiSymbols(rawMarkdown, cleanerConfig);
  }, [rawMarkdown, cleanerConfig]);

  // When cleaned text changes, auto-map markdown content into sections
  useEffect(() => {
    if (!cleanedText.trim() || sections.length === 0) return;

    const blocks = parseCleanBlocks(cleanedText);
    const updatedSections = [...sections];

    let currentSectionIdx = -1;

    blocks.forEach(block => {
      if (block.type === 'heading') {
        const hContent = block.content.trim().toLowerCase();
        // Find matching section in template
        const matchIdx = updatedSections.findIndex(s => {
          const numTitle = `${s.numbering} ${s.title}`.trim().toLowerCase();
          const fullH = s.fullHeading.trim().toLowerCase();
          const titleOnly = s.title.trim().toLowerCase();
          return hContent.includes(numTitle) || hContent.includes(fullH) || hContent.includes(titleOnly) ||
                 numTitle.includes(hContent) || fullH.includes(hContent);
        });

        if (matchIdx !== -1) {
          currentSectionIdx = matchIdx;
          // reset filled content for new heading
          updatedSections[currentSectionIdx].filledContent = '';
        }
      } else if (block.type === 'paragraph' && currentSectionIdx !== -1) {
        if (updatedSections[currentSectionIdx].filledContent) {
          updatedSections[currentSectionIdx].filledContent += `\n\n${block.content}`;
        } else {
          updatedSections[currentSectionIdx].filledContent = block.content;
        }
      } else if (block.type === 'list' && currentSectionIdx !== -1) {
        const listText = block.items.map(item => `• ${item}`).join('\n');
        if (updatedSections[currentSectionIdx].filledContent) {
          updatedSections[currentSectionIdx].filledContent += `\n\n${listText}`;
        } else {
          updatedSections[currentSectionIdx].filledContent = listText;
        }
      }
    });

    setSections(updatedSections);
  }, [cleanedText]);

  // Handle .docx File Upload
  const handleFileUpload = async (file) => {
    setIsLoadingDocx(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const parsed = await parseDocxOpenXml(arrayBuffer);

      setTemplateFile(file);
      setOriginalZip(parsed.zip);
      setDocXml(parsed.docXml);
      setSections(parsed.sections);
      setMetadata(parsed.metadata);
      setMediaImages(parsed.mediaImages);

      const baseName = file.name.replace(/\.docx$/i, '');
      setFilename(`${baseName}_Rellenado.docx`);
    } catch (error) {
      console.error('Error parsing docx:', error);
      alert('Error al leer el archivo Word: ' + error.message);
    } finally {
      setIsLoadingDocx(false);
    }
  };

  // Remove Template
  const handleRemoveTemplate = () => {
    setTemplateFile(null);
    setOriginalZip(null);
    setDocXml(null);
    setSections([]);
    setMetadata(null);
    setMediaImages({});
  };

  // Generate & Download Exact .docx
  const handleGenerateDocx = async () => {
    if (!sections || sections.length === 0) {
      alert('No hay secciones o plantilla cargada para generar el Word.');
      return;
    }

    setIsGenerating(true);
    try {
      let outputBlob;

      if (originalZip && docXml) {
        // High fidelity OpenXML injection into original binary template
        outputBlob = await injectAndSaveDocx(
          originalZip,
          docXml,
          sections,
          metadata || {},
          cleanerConfig
        );
      } else {
        // Fallback generator
        const { generateAndDownloadDocx } = await import('./utils/docxGenerator');
        outputBlob = await generateAndDownloadDocx(
          sections.map(s => ({
            type: 'heading',
            level: s.level || 1,
            content: `${s.numbering} ${s.title}`
          })).concat(sections.filter(s => s.filledContent).map(s => ({
            type: 'paragraph',
            content: s.filledContent
          }))),
          { filename },
          cleanerConfig
        );
      }

      const finalName = filename.endsWith('.docx') ? filename : `${filename}.docx`;
      saveAs(outputBlob, finalName);

      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error('Error generating docx:', err);
      alert('Error al generar el archivo Word: ' + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  // Load Built-in INACAP Sample
  const handleLoadSample = () => {
    setTemplateFile({ name: 'INACAP_Plantilla_Formulacion_Proyecto_Titulo.docx' });
    setSections(INACAP_SAMPLE_SECTIONS);
    setMetadata(INACAP_SAMPLE_METADATA);
    setRawMarkdown(SAMPLE_AI_MARKDOWN);
    setFilename('Formulacion_Proyecto_Titulo_Rellenado.docx');
  };

  // Reset All
  const handleResetAll = () => {
    if (confirm('¿Deseas reiniciar y limpiar el espacio de trabajo?')) {
      handleRemoveTemplate();
      setRawMarkdown('');
      setFilename('Documento_Final.docx');
    }
  };

  const logoUrl = Object.values(mediaImages)[0] || null;

  return (
    <div className={isDarkMode ? 'dark-theme' : 'light-theme'} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Header
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        onLoadSample={handleLoadSample}
        onResetAll={handleResetAll}
        openSettings={() => setIsCleanerModalOpen(true)}
        cleanerStats={stats}
      />

      {/* Main Container */}
      <main style={{ flex: 1, padding: '1.5rem 2rem', maxWidth: '1800px', margin: '0 auto', width: '100%' }}>
        {/* 3-Column Interactive Workspace */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '1.5rem',
          alignItems: 'stretch'
        }}>
          {/* Column 1: Base Docx Template */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <DocxUploader
              templateFile={templateFile}
              templateData={sections.length > 0 ? {
                structure: sections,
                placeholders: metadata ? Object.keys(metadata).filter(k => metadata[k]) : []
              } : null}
              isLoading={isLoadingDocx}
              onFileUpload={handleFileUpload}
              onRemoveTemplate={handleRemoveTemplate}
            />
          </div>

          {/* Column 2: Markdown & AI Input */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <MarkdownInput
              rawMarkdown={rawMarkdown}
              cleanedMarkdown={cleanedText}
              stats={stats}
              onChangeRawMarkdown={setRawMarkdown}
              onOpenCleanerSettings={() => setIsCleanerModalOpen(true)}
            />
          </div>

          {/* Column 3: Output Preview & Exact Word Generator */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <DocumentViewer
              sections={sections}
              metadata={metadata}
              onChangeMetadata={setMetadata}
              onGenerateDocx={handleGenerateDocx}
              isGenerating={isGenerating}
              filename={filename}
              onChangeFilename={setFilename}
              logoUrl={logoUrl}
            />
          </div>
        </div>
      </main>

      {/* AI Cleaner Settings Modal */}
      <CleanerSettingsModal
        isOpen={isCleanerModalOpen}
        onClose={() => setIsCleanerModalOpen(false)}
        config={cleanerConfig}
        onChangeConfig={setCleanerConfig}
        stats={stats}
      />
    </div>
  );
}
