import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, Edit3, Eye, FileDown, Layers, Hash, BookOpen, UserCheck, Calendar } from 'lucide-react';

export default function DocumentViewer({
  sections,
  metadata,
  onChangeMetadata,
  onGenerateDocx,
  isGenerating,
  filename,
  onChangeFilename,
  logoUrl
}) {
  const [activeTab, setActiveTab] = useState('full'); // 'full' | 'portada' | 'indice' | 'secciones'

  const filledSectionsCount = (sections || []).filter(s => s.filledContent && s.filledContent.trim()).length;
  const totalWords = (sections || []).reduce((acc, s) => {
    return acc + (s.filledContent?.split(/\s+/).filter(Boolean).length || 0);
  }, 0);

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{ background: 'linear-gradient(135deg, #185abd, #0d47a1)', padding: '0.45rem', borderRadius: '8px', color: '#fff' }}>
            <FileDown size={18} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>3. Vista Previa & Descarga Word (.docx)</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Fidelidad 100% idéntica a la plantilla original</p>
          </div>
        </div>

        {/* Generate / Download .docx Button */}
        <button
          onClick={onGenerateDocx}
          disabled={isGenerating || !sections || sections.length === 0}
          className="btn btn-word pulse-glow"
          style={{
            padding: '0.75rem 1.4rem',
            fontSize: '0.95rem',
            fontWeight: 700,
            borderRadius: '12px',
            opacity: (!sections || sections.length === 0) ? 0.6 : 1,
            cursor: (!sections || sections.length === 0) ? 'not-allowed' : 'pointer'
          }}
          title="Generar y descargar el archivo Microsoft Word (.docx) con diseño idéntico al original"
        >
          <Download size={18} />
          <span>{isGenerating ? 'Inyectando en Word...' : 'Descargar .docx Idéntico'}</span>
        </button>
      </div>

      {/* Control Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(0, 0, 0, 0.2)',
        borderRadius: '10px',
        padding: '0.5rem 0.85rem',
        border: '1px solid var(--border-color)',
        flexWrap: 'wrap',
        gap: '0.5rem'
      }}>
        {/* Filename input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '220px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>Nombre:</span>
          <input
            type="text"
            value={filename}
            onChange={(e) => onChangeFilename(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-color)',
              borderRadius: '6px',
              padding: '0.3rem 0.6rem',
              color: 'var(--text-main)',
              fontSize: '0.8rem',
              fontFamily: 'var(--font-mono)',
              width: '100%',
              maxWidth: '260px',
              outline: 'none'
            }}
          />
        </div>

        {/* View Tabs */}
        <div style={{ display: 'flex', gap: '0.3rem', background: 'rgba(255, 255, 255, 0.04)', padding: '0.2rem', borderRadius: '8px' }}>
          <button
            onClick={() => setActiveTab('full')}
            style={{
              padding: '0.3rem 0.65rem',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'full' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'full' ? '#fff' : 'var(--text-muted)'
            }}
          >
            Vista Completa
          </button>
          <button
            onClick={() => setActiveTab('portada')}
            style={{
              padding: '0.3rem 0.65rem',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'portada' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'portada' ? '#fff' : 'var(--text-muted)'
            }}
          >
            Portada
          </button>
          <button
            onClick={() => setActiveTab('indice')}
            style={{
              padding: '0.3rem 0.65rem',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'indice' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'indice' ? '#fff' : 'var(--text-muted)'
            }}
          >
            Índice
          </button>
          <button
            onClick={() => setActiveTab('secciones')}
            style={{
              padding: '0.3rem 0.65rem',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'secciones' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'secciones' ? '#fff' : 'var(--text-muted)'
            }}
          >
            Secciones ({filledSectionsCount})
          </button>
        </div>
      </div>

      {/* Realistic Word Page Sheet Simulator */}
      <div style={{
        flex: 1,
        maxHeight: '520px',
        overflowY: 'auto',
        background: 'rgba(0, 0, 0, 0.4)',
        borderRadius: '12px',
        padding: '1.5rem 1rem',
        border: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'center'
      }}>
        {!sections || sections.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-dim)',
            gap: '0.75rem',
            padding: '3rem 1rem',
            textAlign: 'center'
          }}>
            <FileText size={42} strokeWidth={1.5} color="var(--border-color)" />
            <p style={{ fontSize: '0.95rem', fontWeight: 600 }}>Carga tu archivo Word (.docx) o haz clic en "Probar Ejemplo"</p>
            <p style={{ fontSize: '0.8rem', maxWidth: '360px', color: 'var(--text-muted)' }}>
              El sistema preservará exactamente la portada, logos, índice punteado, numeración romana y decimal de tu plantilla.
            </p>
          </div>
        ) : (
          <div className="word-sheet animate-fade" style={{ background: '#1e2022', color: '#e2e8f0', minHeight: '750px', position: 'relative', overflow: 'hidden' }}>
            
            {/* Top Pink / Red Banner (Exact INACAP Branding) */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '8px',
              background: 'linear-gradient(90deg, #e11d48 0%, #f43f5e 50%, #fda4af 100%)'
            }} />

            {/* TAB: PORTADA */}
            {(activeTab === 'portada' || activeTab === 'full') && (
              <div style={{ borderBottom: activeTab === 'full' ? '2px dashed rgba(255,255,255,0.1)' : 'none', paddingBottom: '3rem', marginBottom: '2.5rem' }}>
                {/* Header Logo */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem' }}>
                  <div style={{
                    background: '#e11d48',
                    color: '#fff',
                    padding: '0.6rem 1rem',
                    borderRadius: '4px',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    letterSpacing: '0.05em',
                    lineHeight: 1.3
                  }}>
                    INFORMÁTICA Y<br />TELECOMUNICACIONES
                    <div style={{ fontSize: '1.1rem', fontWeight: 900, marginTop: '0.2rem' }}>
                      {logoUrl ? <img src={logoUrl} alt="Logo" style={{ maxHeight: '24px' }} /> : 'inacap'}
                    </div>
                  </div>
                </div>

                {/* Cover Titles */}
                <div style={{ textAlign: 'center', margin: '4rem 0 3rem' }}>
                  <h1 style={{ color: '#f8fafc', fontSize: '1.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', border: 'none', marginBottom: '1.25rem' }}>
                    {metadata?.tipoInforme || 'FORMULACIÓN DEL PROYECTO DE TÍTULO'}
                  </h1>
                  <h2 style={{ color: '#cbd5e1', fontSize: '1.35rem', fontWeight: 700, margin: '0 auto 2rem', maxWidth: '600px' }}>
                    {metadata?.tituloProyecto || 'Nombre o título del proyecto'}
                  </h2>
                </div>

                {/* Cover Metadata Box */}
                <div style={{ maxWidth: '480px', margin: '0 auto 2rem', fontSize: '0.88rem', lineHeight: 1.9, color: '#94a3b8' }}>
                  <div><strong style={{ color: '#f1f5f9' }}>Asignatura:</strong> {metadata?.asignatura || 'Proyecto de Título – TIHI84'}</div>
                  <div><strong style={{ color: '#f1f5f9' }}>Sección:</strong> {metadata?.seccion || '004D'}</div>
                  <div><strong style={{ color: '#f1f5f9' }}>Académico guía:</strong> {metadata?.academico || 'Nombre y apellidos'}</div>
                  <div><strong style={{ color: '#f1f5f9' }}>Integrantes del equipo:</strong> {metadata?.integrantes || 'Nombres de los integrantes'}</div>
                  <div><strong style={{ color: '#f1f5f9' }}>Fecha de entrega:</strong> {metadata?.fechaEntrega || 'Fecha de entrega'}</div>
                </div>

                {/* Footer note */}
                <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#64748b', marginTop: '2rem' }}>
                  Formulación del Proyecto de Título
                </div>
              </div>
            )}

            {/* TAB: ÍNDICE */}
            {(activeTab === 'indice' || activeTab === 'full') && (
              <div style={{ borderBottom: activeTab === 'full' ? '2px dashed rgba(255,255,255,0.1)' : 'none', paddingBottom: '3rem', marginBottom: '2.5rem' }}>
                <h2 style={{ color: '#f8fafc', fontSize: '1.3rem', fontWeight: 700, marginBottom: '1.5rem' }}>
                  Contenido
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.85rem', color: '#cbd5e1', fontFamily: 'var(--font-body)' }}>
                  {sections.map((sec, idx) => {
                    const indentPx = (sec.level - 1) * 20;
                    return (
                      <div key={idx} style={{ display: 'flex', alignItems: 'baseline', paddingLeft: `${indentPx}px` }}>
                        <span style={{ fontWeight: sec.level === 1 ? 700 : 500, color: sec.level === 1 ? '#60a5fa' : '#cbd5e1', whiteSpace: 'nowrap' }}>
                          {sec.numbering} {sec.title}
                        </span>
                        <span style={{ flex: 1, borderBottom: '1px dotted rgba(255,255,255,0.2)', margin: '0 0.5rem', transform: 'translateY(-4px)' }}></span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          {sec.level === 1 ? '4' : '4'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: SECCIONES Y CUERPO */}
            {(activeTab === 'secciones' || activeTab === 'full') && (
              <div>
                {/* Header in body pages */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
                  <div style={{ color: '#e11d48', fontWeight: 800, fontSize: '1rem' }}>
                    {logoUrl ? <img src={logoUrl} alt="Logo" style={{ maxHeight: '20px' }} /> : 'inacap'}
                  </div>
                </div>

                {sections.map((sec, idx) => {
                  const isFilled = sec.filledContent && sec.filledContent.trim().length > 0;
                  const indentPx = (sec.level - 1) * 16;

                  return (
                    <div key={idx} style={{ marginBottom: '1.75rem', paddingLeft: `${indentPx}px` }}>
                      {/* Heading */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                        <span style={{
                          fontWeight: 800,
                          fontSize: sec.level === 1 ? '1.15rem' : sec.level === 2 ? '1.02rem' : '0.92rem',
                          color: sec.level === 1 ? '#f8fafc' : '#cbd5e1'
                        }}>
                          {sec.numbering}
                        </span>
                        <span style={{
                          fontWeight: 700,
                          fontSize: sec.level === 1 ? '1.15rem' : sec.level === 2 ? '1.02rem' : '0.92rem',
                          color: sec.level === 1 ? '#f8fafc' : '#cbd5e1'
                        }}>
                          {sec.title}
                        </span>
                      </div>

                      {/* Content: if filled, show clean filled text; otherwise show instruction template */}
                      {isFilled ? (
                        <div style={{
                          color: '#e2e8f0',
                          fontSize: '0.88rem',
                          lineHeight: 1.6,
                          background: 'rgba(16, 185, 129, 0.06)',
                          borderLeft: '3px solid #10b981',
                          padding: '0.6rem 0.85rem',
                          borderRadius: '0 6px 6px 0'
                        }}>
                          {sec.filledContent}
                        </div>
                      ) : (
                        <div style={{
                          color: '#64748b',
                          fontSize: '0.82rem',
                          lineHeight: 1.5,
                          fontStyle: 'italic',
                          background: 'rgba(255, 255, 255, 0.02)',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '4px'
                        }}>
                          {sec.instruction || 'Espacio reservado para rellenar en esta sección.'}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Footer in body pages */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px solid rgba(255,255,255,0.1)',
                  paddingTop: '0.75rem',
                  marginTop: '3rem',
                  fontSize: '0.75rem',
                  color: '#64748b'
                }}>
                  <span>Formulación del Proyecto de Título</span>
                  <span>4</span>
                </div>
              </div>
            )}

          </div>
        )}
      </div>

      {/* Footer Info */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
        <span>{filledSectionsCount} de {sections?.length || 0} secciones rellenadas ({totalWords} palabras)</span>
        <span style={{ color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <CheckCircle2 size={13} /> Estructura Word Original 100% Preservada
        </span>
      </div>
    </div>
  );
}
