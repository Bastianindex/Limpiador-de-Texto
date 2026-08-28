import React from 'react';
import { GitMerge, ArrowRight, Check, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

export default function StructureMapper({
  templateStructure,
  cleanedBlocks,
  mappingMode,
  setMappingMode,
  onAutoMap,
  placeholderValues,
  onChangePlaceholderValue,
  placeholders
}) {
  if (!templateStructure || templateStructure.length === 0) {
    return null;
  }

  return (
    <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.2)', padding: '0.35rem', borderRadius: '6px', color: '#818cf8' }}>
            <GitMerge size={16} />
          </div>
          <span style={{ fontSize: '0.92rem', fontWeight: 700 }}>Modo de Rellenado y Fusión con Plantilla</span>
        </div>

        <div style={{ display: 'flex', gap: '0.4rem', background: 'rgba(0,0,0,0.2)', padding: '0.2rem', borderRadius: '6px' }}>
          <button
            onClick={() => setMappingMode('auto')}
            style={{
              padding: '0.25rem 0.65rem',
              borderRadius: '4px',
              fontSize: '0.75rem',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              background: mappingMode === 'auto' ? 'var(--primary)' : 'transparent',
              color: mappingMode === 'auto' ? '#fff' : 'var(--text-muted)'
            }}
          >
            Auto-Fusión Directa
          </button>
          {placeholders && placeholders.length > 0 && (
            <button
              onClick={() => setMappingMode('placeholders')}
              style={{
                padding: '0.25rem 0.65rem',
                borderRadius: '4px',
                fontSize: '0.75rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                background: mappingMode === 'placeholders' ? 'var(--primary)' : 'transparent',
                color: mappingMode === 'placeholders' ? '#fff' : 'var(--text-muted)'
              }}
            >
              Variables ({placeholders.length})
            </button>
          )}
        </div>
      </div>

      {mappingMode === 'placeholders' && placeholders && placeholders.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem', marginTop: '0.5rem' }}>
          {placeholders.map((ph, idx) => (
            <div key={idx} style={{ background: 'rgba(255,255,255,0.03)', padding: '0.6rem 0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <label style={{ fontSize: '0.72rem', color: '#67e8f9', fontFamily: 'var(--font-mono)', display: 'block', marginBottom: '0.25rem' }}>
                {ph}
              </label>
              <input
                type="text"
                value={placeholderValues[ph] || ''}
                onChange={(e) => onChangePlaceholderValue(ph, e.target.value)}
                placeholder="Escribe el valor a inyectar..."
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  padding: '0.35rem 0.5rem',
                  color: 'var(--text-main)',
                  fontSize: '0.8rem',
                  outline: 'none'
                }}
              />
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.02)', padding: '0.6rem 0.85rem', borderRadius: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={14} color="#34d399" />
            <span>
              Se están fusionando {cleanedBlocks.length} bloques sanitizados de información dentro de las {templateStructure.length} secciones de la plantilla Word.
            </span>
          </div>
          <button
            onClick={onAutoMap}
            className="btn btn-secondary"
            style={{ fontSize: '0.72rem', padding: '0.25rem 0.6rem' }}
          >
            <RefreshCw size={12} /> Refrescar Fusión
          </button>
        </div>
      )}
    </div>
  );
}
