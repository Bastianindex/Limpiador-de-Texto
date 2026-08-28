import React from 'react';
import { X, ShieldCheck, Check, Info, Sparkles, Trash2 } from 'lucide-react';

export default function CleanerSettingsModal({
  isOpen,
  onClose,
  config,
  onChangeConfig,
  stats
}) {
  if (!isOpen) return null;

  const toggleOption = (key) => {
    onChangeConfig({
      ...config,
      [key]: !config[key]
    });
  };

  const optionsList = [
    {
      key: 'removeAsterisks',
      title: 'Eliminar Asteriscos Crudos (**, *)',
      description: 'Remueve **texto** y *texto* que dejan las IA, convirtiéndolos en texto limpio y estilizado en Word.',
      badge: `${stats.asterisksRemoved || 0} detectados`,
      color: '#818cf8'
    },
    {
      key: 'removeSlashes',
      title: 'Eliminar Barras y Comentarios (//)',
      description: 'Remueve líneas de comentarios tipo // y barras diagonales residuales que arruinan la presentación.',
      badge: `${stats.slashesRemoved || 0} detectados`,
      color: '#06b6d4'
    },
    {
      key: 'removeCodeFences',
      title: 'Eliminar Bloques de Código Markdown (```)',
      description: 'Quita los envoltorios ```markdown y ``` que colocan ChatGPT, Claude o Copilot.',
      badge: `${stats.fencesRemoved || 0} detectados`,
      color: '#10b981'
    },
    {
      key: 'removeAiPreamble',
      title: 'Remover Saludos e Introducciones de IA',
      description: 'Elimina automáticamente frases como "Claro, aquí tienes...", "Espero que esto te ayude", etc.',
      badge: 'Filtro NLP',
      color: '#f59e0b'
    },
    {
      key: 'removeSystemTags',
      title: 'Eliminar Etiquetas de Sistema ([AI Output], etc.)',
      description: 'Remueve tags entre corchetes o etiquetas XML añadidas por la IA.',
      badge: `${stats.tagsRemoved || 0} detectados`,
      color: '#ec4899'
    },
    {
      key: 'cleanEscapes',
      title: 'Limpiar Caracteres de Escape (\\*, \\_)',
      description: 'Convierte barras invertidas de escape en caracteres normales.',
      badge: 'Auto-fix',
      color: '#6366f1'
    },
    {
      key: 'normalizeSpaces',
      title: 'Normalizar Espacios y Saltos Múltiples',
      description: 'Compacta saltos de línea excesivos manteniendo el espaciado profesional de Word.',
      badge: 'Formateo',
      color: '#a855f7'
    }
  ];

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '1.5rem',
      animation: 'fadeIn 0.2s ease'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '650px',
        maxHeight: '90vh',
        overflowY: 'auto',
        padding: '2rem',
        position: 'relative',
        background: 'var(--bg-secondary)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.15)', padding: '0.6rem', borderRadius: '10px', color: 'var(--primary-light)' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Depurador & Limpiador de Símbolos IA</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Configura los filtros para eliminar rastros de IA antes de generar el Word (.docx)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.4rem', borderRadius: '8px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Total stats pill */}
        <div style={{
          background: 'rgba(99, 102, 241, 0.08)',
          border: '1px solid rgba(99, 102, 241, 0.25)',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} color="#818cf8" />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Total de artefactos depurados:</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <span className="badge badge-purple">
              {stats.asterisksRemoved + stats.slashesRemoved + stats.fencesRemoved + stats.tagsRemoved} Símbolos
            </span>
          </div>
        </div>

        {/* Options List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {optionsList.map(opt => {
            const isChecked = config[opt.key];
            return (
              <div
                key={opt.key}
                onClick={() => toggleOption(opt.key)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  padding: '1rem',
                  borderRadius: '12px',
                  background: isChecked ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.01)',
                  border: isChecked ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid var(--border-color)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', gap: '0.75rem', flex: 1, paddingRight: '1rem' }}>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '6px',
                    border: isChecked ? 'none' : '2px solid var(--text-dim)',
                    background: isChecked ? 'var(--primary)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '2px',
                    flexShrink: 0
                  }}>
                    {isChecked && <Check size={14} color="#fff" strokeWidth={3} />}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                      <span style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-main)' }}>{opt.title}</span>
                      <span style={{ fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '6px', background: 'rgba(255,255,255,0.06)', color: opt.color }}>
                        {opt.badge}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{opt.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button onClick={onClose} className="btn btn-primary" style={{ minWidth: '130px' }}>
            Aplicar y Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
