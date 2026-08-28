import React, { useRef } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Layers, Table as TableIcon, List, Hash, Tag } from 'lucide-react';

export default function DocxUploader({
  templateFile,
  templateData,
  isLoading,
  onFileUpload,
  onRemoveTemplate
}) {
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.docx')) {
        onFileUpload(file);
      } else {
        alert('Por favor selecciona un archivo con extensión .docx de Microsoft Word.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: 'rgba(24, 90, 189, 0.2)', padding: '0.45rem', borderRadius: '8px', color: '#60a5fa' }}>
            <FileText size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>1. Plantilla Base (.docx)</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Copia la estructura original exacta de Word</p>
          </div>
        </div>

        {templateData && (
          <span className="badge badge-green">
            <CheckCircle2 size={12} /> Estructura Extraída
          </span>
        )}
      </div>

      {/* Upload Dropzone */}
      {!templateData ? (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: '2px dashed var(--border-color)',
            borderRadius: '12px',
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            cursor: 'pointer',
            background: 'rgba(255, 255, 255, 0.02)',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            minHeight: '220px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--primary-light)';
            e.currentTarget.style.background = 'rgba(99, 102, 241, 0.04)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-color)';
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".docx"
            style={{ display: 'none' }}
          />

          <div style={{
            background: 'linear-gradient(135deg, rgba(24, 90, 189, 0.2), rgba(99, 102, 241, 0.2))',
            padding: '1rem',
            borderRadius: '50%',
            color: '#818cf8',
            marginBottom: '0.25rem'
          }}>
            <Upload size={28} />
          </div>

          <div>
            <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>
              {isLoading ? 'Analizando estructura del .docx...' : 'Arrastra tu archivo Word (.docx) aquí'}
            </p>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              o haz clic para explorar tus archivos
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)' }}>
              .docx compatible
            </span>
            <span style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-dim)' }}>
              Tablas, Títulos y Listas
            </span>
          </div>
        </div>
      ) : (
        /* Template Structure Tree Overview */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
          {/* File Card */}
          <div style={{
            background: 'rgba(24, 90, 189, 0.1)',
            border: '1px solid rgba(24, 90, 189, 0.3)',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', overflow: 'hidden' }}>
              <FileText size={18} color="#60a5fa" />
              <div style={{ overflow: 'hidden' }}>
                <p style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {templateFile?.name || 'Plantilla_Word_Base.docx'}
                </p>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {templateData.structure.length} secciones jerárquicas extraídas
                </p>
              </div>
            </div>

            <button
              onClick={onRemoveTemplate}
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.35rem 0.7rem' }}
            >
              Cambiar
            </button>
          </div>

          {/* Placeholders if any detected */}
          {templateData.placeholders && templateData.placeholders.length > 0 && (
            <div style={{ background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.25)', borderRadius: '10px', padding: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                <Tag size={14} color="#22d3ee" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#22d3ee' }}>Variables detectadas para rellenar:</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {templateData.placeholders.map((ph, i) => (
                  <span key={i} style={{ fontSize: '0.7rem', background: 'rgba(6, 182, 212, 0.15)', color: '#67e8f9', padding: '0.15rem 0.45rem', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
                    {ph}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tree list */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.2)',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
            padding: '0.75rem',
            maxHeight: '300px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
              Estructura Extraída Nodo por Nodo:
            </div>
            {templateData.structure.map((sec, idx) => (
              <div
                key={sec.id || idx}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '6px',
                  padding: '0.5rem 0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.8rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                  <Hash size={14} color="#818cf8" />
                  <span style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {sec.title}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  {(sec.elements || []).some(e => e.type === 'table') && (
                    <span title="Contiene tabla" style={{ color: '#22d3ee' }}><TableIcon size={13} /></span>
                  )}
                  {(sec.elements || []).some(e => e.type === 'list') && (
                    <span title="Contiene lista" style={{ color: '#34d399' }}><List size={13} /></span>
                  )}
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>
                    {(sec.elements || []).length || (sec.paragraphs || []).length || 1} el.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
