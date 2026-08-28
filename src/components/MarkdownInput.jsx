import React, { useState, useRef } from 'react';
import { FileCode, Sparkles, Clipboard, Trash2, Eye, Code, Check, ShieldCheck } from 'lucide-react';

export default function MarkdownInput({
  rawMarkdown,
  cleanedMarkdown,
  stats,
  onChangeRawMarkdown,
  onOpenCleanerSettings
}) {
  const [activeTab, setActiveTab] = useState('raw'); // 'raw' | 'cleaned'
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        onChangeRawMarkdown(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChangeRawMarkdown(text);
      }
    } catch (err) {
      console.warn('Could not read clipboard', err);
    }
  };

  const handleCopyCleaned = () => {
    navigator.clipboard.writeText(cleanedMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalSanitized = (stats?.asterisksRemoved || 0) + (stats?.slashesRemoved || 0) + (stats?.fencesRemoved || 0) + (stats?.tagsRemoved || 0);

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.2)', padding: '0.45rem', borderRadius: '8px', color: '#818cf8' }}>
            <FileCode size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>2. Información .md & Depurador IA</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pega o sube los datos con los que rellenarás el Word</p>
          </div>
        </div>

        {/* AI Clean status pill */}
        <button
          onClick={onOpenCleanerSettings}
          className="badge badge-purple"
          style={{ cursor: 'pointer', border: '1px solid rgba(99, 102, 241, 0.4)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
          title="Ver estadísticas y filtros de IA"
        >
          <ShieldCheck size={13} color="#a5b4fc" />
          <span>{totalSanitized > 0 ? `${totalSanitized} Símbolos IA Eliminados` : 'Depurador IA Activo'}</span>
        </button>
      </div>

      {/* Tabs & Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.6rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem', background: 'rgba(0,0,0,0.2)', padding: '0.2rem', borderRadius: '8px' }}>
          <button
            onClick={() => setActiveTab('raw')}
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: '6px',
              fontSize: '0.8rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: activeTab === 'raw' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'raw' ? '#fff' : 'var(--text-muted)'
            }}
          >
            <Code size={14} /> Entrada Original (.md / IA)
          </button>
          <button
            onClick={() => setActiveTab('cleaned')}
            style={{
              padding: '0.35rem 0.85rem',
              borderRadius: '6px',
              fontSize: '0.8rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: activeTab === 'cleaned' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'cleaned' ? '#fff' : 'var(--text-muted)'
            }}
          >
            <Sparkles size={14} /> Vista Sanitizada (Limpia)
          </button>
        </div>

        {/* Quick action buttons */}
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".md,.markdown,.txt"
            style={{ display: 'none' }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-secondary"
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
            title="Cargar archivo .md o .txt"
          >
            Cargar .md
          </button>
          <button
            onClick={handlePasteClipboard}
            className="btn btn-secondary"
            style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
            title="Pegar del portapapeles"
          >
            <Clipboard size={13} /> Pegar
          </button>
          {rawMarkdown && (
            <button
              onClick={() => onChangeRawMarkdown('')}
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem', color: 'var(--accent-rose)' }}
              title="Borrar texto"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Editor / Text Area */}
      <div style={{ position: 'relative', flex: 1, minHeight: '340px', display: 'flex', flexDirection: 'column' }}>
        {activeTab === 'raw' ? (
          <textarea
            value={rawMarkdown}
            onChange={(e) => onChangeRawMarkdown(e.target.value)}
            placeholder="Pega aquí el contenido .md generado por IA o redactado por ti. El sistema eliminará automáticamente símbolos como **, //, ``` y rellenará la estructura del Word..."
            style={{
              width: '100%',
              flex: 1,
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '1rem',
              color: 'var(--text-main)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              lineHeight: 1.6,
              resize: 'none',
              outline: 'none',
              transition: 'border-color 0.2s ease'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
          />
        ) : (
          <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                width: '100%',
                flex: 1,
                background: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '10px',
                padding: '1rem',
                color: '#e2e8f0',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                lineHeight: 1.6,
                overflowY: 'auto',
                whiteSpace: 'pre-wrap'
              }}
            >
              {cleanedMarkdown || (
                <span style={{ color: 'var(--text-dim)', fontStyle: 'italic' }}>
                  No hay contenido para sanitizar aún. Pega texto en la pestaña original.
                </span>
              )}
            </div>

            {cleanedMarkdown && (
              <button
                onClick={handleCopyCleaned}
                className="btn btn-secondary"
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  fontSize: '0.75rem',
                  padding: '0.35rem 0.7rem',
                  background: 'rgba(16, 185, 129, 0.2)',
                  borderColor: 'rgba(16, 185, 129, 0.4)',
                  color: '#34d399'
                }}
              >
                {copied ? <><Check size={13} /> Copiado</> : <><Clipboard size={13} /> Copiar Limpio</>}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Info Footer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
        <span>{rawMarkdown.length} caracteres | {rawMarkdown.split(/\s+/).filter(Boolean).length} palabras</span>
        <span style={{ color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Sparkles size={12} /> Limpieza en tiempo real activa
        </span>
      </div>
    </div>
  );
}
