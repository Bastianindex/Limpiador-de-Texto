import React from 'react';
import { FileText, Sparkles, Sliders, Sun, Moon, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function Header({
  isDarkMode,
  setIsDarkMode,
  onLoadSample,
  onResetAll,
  openSettings,
  activeStep,
  cleanerStats
}) {
  return (
    <header className="header-container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div className="logo-badge">
          <div className="logo-icon">
            <FileText size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>DocxFlow</span>
              <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>PRO</span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 400 }}>
              Copia de Plantillas Word (.docx) & Depurador IA
            </p>
          </div>
        </div>

        {/* Status indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.04)', padding: '0.35rem 0.75rem', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 8px #10b981' }}></span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Motor Word Nativo Listo</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {/* Sample Load Button */}
        <button
          onClick={onLoadSample}
          className="btn btn-secondary"
          title="Cargar plantilla y texto de prueba con símbolos de IA para probar al instante"
        >
          <Sparkles size={16} color="#818cf8" />
          <span>Probar Ejemplo</span>
        </button>

        {/* AI Cleaner Settings */}
        <button
          onClick={openSettings}
          className="btn btn-secondary"
          title="Configuración de limpieza de IA"
        >
          <Sliders size={16} />
          <span>Filtros IA</span>
          {cleanerStats && (cleanerStats.asterisksRemoved > 0 || cleanerStats.slashesRemoved > 0) && (
            <span className="badge badge-cyan" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
              {cleanerStats.asterisksRemoved + cleanerStats.slashesRemoved + cleanerStats.fencesRemoved} Limpiados
            </span>
          )}
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="btn btn-secondary"
          style={{ padding: '0.65rem', borderRadius: '10px' }}
          title={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {isDarkMode ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#6366f1" />}
        </button>

        {/* Reset Button */}
        <button
          onClick={onResetAll}
          className="btn btn-secondary"
          style={{ padding: '0.65rem', borderRadius: '10px', color: 'var(--text-dim)' }}
          title="Reiniciar todo el espacio de trabajo"
        >
          <RefreshCw size={17} />
        </button>
      </div>
    </header>
  );
}
