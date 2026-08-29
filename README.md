# DocxFlow — OpenXML Template Engine & AI Markdown Sanitizer 📄✨

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![OpenXML](https://img.shields.io/badge/OpenXML-WordprocessingML-2B579A?style=flat-square&logo=microsoftword&logoColor=white)](https://www.iso.org/standard/71691.html)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

Una plataforma de ingeniería de documentos **100% client-side** diseñada para resolver el desacople entre el contenido no estructurado generado por Modelos de Lenguaje (LLMs como ChatGPT, Claude o DeepSeek) y plantillas corporativas/académicas estrictas en formato **Microsoft Word (.docx)**.

El sistema ejecuta descompresión binaria en memoria, extracción y manipulación del árbol **OpenXML AST**, sanitización heurística de ruido/artefactos de IA y auto-mapeo semántico de secciones para producir documentos institucionales de alta fidelidad sin alterar estilos, encabezados, pies de página, fuentes ni identidades gráficas.

---

## 🚀 Key Features

- **Inyección OpenXML In-Place de Alta Fidelidad**: Manipulación directa del DOM XML (`word/document.xml`) manteniendo intactas las propiedades de párrafo (`w:pPr`), propiedades de corrida (`w:rPr`), encabezados, pies de página, tablas y numeración multinivel.
- **Pipeline de Sanitización de IA en Tiempo Real**: Motor configurable de expresiones regulares y filtros NLP para depurar saludos conversacionales, bloques de código (\`\`\`markdown), asteriscos (\*\*), barras de comentario (//), etiquetas de sistema y artefactos de escape.
- **Parser Jerárquico Multinivel**: Detección y extracción automática de esquemas con numeración romana (`I.`, `II.`), numeración decimal profunda (`2.1.1.1`) y metadatos de portada institucional (Asignatura, Integrantes, Docente Guía, Fechas).
- **Extracción de Recursos Multimedia**: Desempaquetado y reutilización dinámica de logotipos e imágenes vectoriales/rasterizadas alojadas en `word/media/`.
- **Auto-Mapeo Semántico**: Algoritmo de correspondencia por coincidencia de títulos y jerarquías que asigna automáticamente bloques Markdown limpios a sus respectivas secciones de plantilla.
- **Emulador Visual de Hoja Word (WYSIWYG)**: Previsualización interactiva tipo pliego A4/Carta con soporte para temas oscuro/claro y estadísticas en vivo.
- **Compilador Dual (In-Place OpenXML + Standalone Generator)**: Generador híbrido capaz de inyectar en archivos `.docx` preexistentes o compilar documentos desde cero mediante la librería `docx` y compresión JSZip `DEFLATE` nivel 9.

---

## 🏛️ Architecture

El sistema opera completamente en el navegador del cliente (*zero-backend footprint*), garantizando privacidad absoluta de datos confidenciales y tiempos de respuesta instantáneos.

```mermaid
graph TD
    subgraph ClientUI ["🎨 Capa de Presentación (React 19 + Vanilla CSS)"]
        UI_H["Header & Action Toolbar"]
        UI_UP["DocxUploader<br/>(Dropzone & Extracción AST)"]
        UI_IN["MarkdownInput<br/>(Editor & Métricas en Vivo)"]
        UI_VW["DocumentViewer<br/>(Emulador Hoja Word & Previsualización)"]
        UI_MOD["CleanerSettingsModal<br/>(Filtros Heurísticos de Sanitización)"]
    end

    subgraph CoreEngine ["⚙️ Motores de Procesamiento en Memoria"]
        ZIP["JSZip Binary Virtual Filesystem"]
        OXML["docxOpenXmlEngine.js<br/>(DOMParser + In-Place XML Injector)"]
        MPARSER["docxParser.js<br/>(Mammoth Semantic Parser)"]
        CLEANER["aiCleaner.js<br/>(Pipeline de Sanitización & Regex Engine)"]
        DOCGEN["docxGenerator.js<br/>(Compilador Standalone DOCX)"]
    end

    subgraph OutputLayer ["📄 Capa de Empaquetado y Descarga"]
        BLOB["Compresión DEFLATE Lvl 9 (Blob)"]
        FS["FileSaver (Descarga Local .docx)"]
    end

    UI_UP -->|ArrayBuffer Binario| ZIP
    ZIP -->|word/document.xml| OXML
    ZIP -->|word/media/*| OXML
    UI_IN -->|Texto Crudo con Artefactos| CLEANER
    CLEANER -->|Bloques Sanitizados AST| OXML
    OXML -->|XML Modificado Serializado| ZIP
    ZIP -->|Generación de Blob| BLOB
    BLOB --> FS
    UI_MOD -.->|Configuración de Filtros| CLEANER
    DOCGEN -.->|Ruta Alternativa Fallback| BLOB
```

---

## 🧩 System Components

| Componente / Módulo | Ubicación | Responsabilidad Técnica |
| :--- | :--- | :--- |
| **`App.jsx`** | [`src/App.jsx`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/App.jsx) | Coordinador central del estado de la aplicación, sincronización reactiva entre sanitizador y plantilla, y control de flujo de exportación. |
| **`DocxUploader.jsx`** | [`src/components/DocxUploader.jsx`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/components/DocxUploader.jsx) | Gestión de carga drag-and-drop de archivos `.docx`, visualización en árbol de nodos y detección de variables. |
| **`MarkdownInput.jsx`** | [`src/components/MarkdownInput.jsx`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/components/MarkdownInput.jsx) | Editor dual (Entrada cruda vs. Vista sanitizada), conteo de palabras/caracteres y monitor de artefactos eliminados. |
| **`DocumentViewer.jsx`** | [`src/components/DocumentViewer.jsx`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/components/DocumentViewer.jsx) | Emulador visual de hojas Word con pestañas de Portada, Índice punteado, Secciones y accionador de descarga. |
| **`StructureMapper.jsx`** | [`src/components/StructureMapper.jsx`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/components/StructureMapper.jsx) | Módulo de auto-fusión de bloques Markdown con secciones estructuradas y mapeo de variables tipo `{{VAR}}`. |
| **`CleanerSettingsModal.jsx`** | [`src/components/CleanerSettingsModal.jsx`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/components/CleanerSettingsModal.jsx) | Modal de configuración granular para habilitar/deshabilitar reglas de filtrado de ruido de IA. |
| **`docxOpenXmlEngine.js`** | [`src/utils/docxOpenXmlEngine.js`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/utils/docxOpenXmlEngine.js) | Motor de bajo nivel para parseo de `w:p`, `w:r`, `w:t`, extracción de logotipos en Base64 e inyección in-place preservando `w:rPr`. |
| **`aiCleaner.js`** | [`src/utils/aiCleaner.js`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/utils/aiCleaner.js) | Pipeline de sanitización heurística, depuración regex de sintaxis markdown y parser de bloques estructurados. |
| **`docxGenerator.js`** | [`src/utils/docxGenerator.js`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/utils/docxGenerator.js) | Compilador standalone con soporte para tablas sombreadas, sangrías, fuentes personalizadas y estilos tipográficos. |
| **`docxParser.js`** | [`src/utils/docxParser.js`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/utils/docxParser.js) | Parser basado en Mammoth para extracción de estructura semántica y detección de marcadores `[[TAG]]`, `[TAG]`, `{{TAG}}`. |

---

## 🧹 AI Sanitization & Cleaning Pipeline

El módulo [`aiCleaner.js`](file:///c:/Users/MSI%20STEALTH%2018/Documents/Limpiador%20de%20texto/src/utils/aiCleaner.js) implementa una tubería secuencial de normalización heurística diseñada para eliminar las inconsistencias típicas de las respuestas de LLMs antes de su inserción en Word:

```mermaid
flowchart TD
    RAW["Entrada Cruda (Markdown / Texto de IA)"] --> F1["1. Remoción de Comentarios HTML (<!-- ... -->)"]
    F1 --> F2["2. Filtrado de Preámbulos y Despedidas Conversacionales"]
    F2 --> F3["3. Eliminación de Etiquetas de Sistema ([AI Output], <response>)"]
    F3 --> F4["4. Desencapsulamiento de Bloques de Código (```markdown, ```)"]
    F4 --> F5["5. Limpieza de Barras Diagonales y Comentarios (//)"]
    F5 --> F6["6. Despojo de Marcadores Bold/Italic crudos (**, *, __)"]
    F6 --> F7["7. Limpieza de Caracteres de Escape (\\*, \\_, \\#)"]
    F7 --> F8["8. Normalización de Espaciados y Saltos de Línea Múltiples"]
    F8 --> AST["Parser de Bloques Estructurados (Headings, Listas, Tablas, Párrafos)"]
    AST --> MAPPED["Bloques Sanitizados Listos para Inyección"]
```

### Reglas de Depuración Heurística:

```javascript
// Configuración por defecto del motor de sanitización
export const DEFAULT_CLEANER_CONFIG = {
  removeAsterisks: true,        // Convierte **texto** o *texto* en contenido limpio sin asteriscos
  removeSlashes: true,          // Elimina comentarios residuales // y barras espurias
  removeCodeFences: true,       // Quita bloques ```markdown, ``` y tildes inversas
  removeAiPreamble: true,       // Elimina "Claro, aquí tienes...", "Espero que esto ayude..."
  removeSystemTags: true,       // Elimina [AI Output], [Respuesta], <thought>, etc.
  removeHtmlComments: true,     // Elimina comentarios embebidos <!-- ... -->
  cleanEscapes: true,           // Normaliza secuencias de escape (\*, \_, \[, \])
  normalizeSpaces: true         // Compacta 3+ saltos de línea a espaciado estándar Word
};
```

---

## ⚙️ OpenXML In-Place Injection Engine

A diferencia de los conversores convencionales que destruyen las plantillas recreándolas desde cero, DocxFlow utiliza inyección quirúrgica en el **DOM XML de WordprocessingML**:

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuario
    participant UI as Interfaz React
    participant OpenXML as docxOpenXmlEngine
    participant JSZip as JSZip Filesystem
    participant Disk as Almacenamiento Local

    User->>UI: Carga Plantilla (.docx)
    UI->>OpenXML: parseDocxOpenXml(arrayBuffer)
    OpenXML->>JSZip: Descomprime archivo binario
    JSZip-->>OpenXML: word/document.xml + word/media/
    OpenXML->>OpenXML: Extrae Nodos de Sección (<w:p>) y Portada
    OpenXML-->>UI: Estructura Jerárquica + Metadatos

    User->>UI: Ingresa Texto Markdown / Datos de IA
    UI->>UI: aiCleaner normaliza texto en tiempo real
    UI->>UI: Auto-mapea bloques a secciones del Word

    User->>UI: Solicita Descargar (.docx)
    UI->>OpenXML: injectAndSaveDocx(zip, docXml, sections, metadata)
    OpenXML->>OpenXML: Clona Documento XML en memoria
    OpenXML->>OpenXML: Inyecta metadatos en portada (<w:t>)
    OpenXML->>OpenXML: Reemplaza párrafos manteniendo run properties (<w:rPr>)
    OpenXML->>OpenXML: Clona <w:p> para bloques multi-párrafo
    OpenXML->>JSZip: Serializa y actualiza word/document.xml
    JSZip->>JSZip: Empaqueta con compresión DEFLATE (Nivel 9)
    JSZip-->>UI: Blob binario generado
    UI->>Disk: FileSaver descarga archivo .docx idéntico
    UI->>User: Notificación & Confetti
```

### Mecánica de Preservación de Nodos OpenXML:
1. **Identificación de Rangos de Texto (`<w:r>`)**: Localiza el primer nodo de corrida dentro del párrafo `<w:p>`.
2. **Reemplazo del Contenido Textual (`<w:t>`)**: Sobrescribe el texto dentro de la etiqueta `<w:t>` existente sin tocar el elemento de formato `<w:rPr>` (que contiene el color, tamaño en medios puntos `w:sz`, fuente `w:rFonts` y estilo negrita/cursiva).
3. **Manejo de Párrafos Huérfanos**: Remueve corridas subsiguientes sobrantes para evitar duplicación de texto residual de la plantilla original.
4. **Inserción de Hermanos (`insertAfterNode`)**: Si una sección contiene múltiples párrafos, el motor clona el nodo base (`nextP.cloneNode(true)`) e inserta los nuevos elementos inmediatamente después en el árbol XML (`parentNode.insertBefore`).

---

## 🔄 State Machine & Execution Flow

```mermaid
stateDiagram-v2
    [*] --> Idle: Inicio de la Aplicación
    
    Idle --> TemplateLoaded: handleFileUpload (.docx)
    Idle --> TemplateLoaded: handleLoadSample (Ejemplo INACAP)
    
    TemplateLoaded --> AnalyzingXML: parseDocxOpenXml()
    AnalyzingXML --> TemplateReady: AST de Secciones y Metadatos Extraídos
    
    TemplateReady --> MarkdownInputted: onChangeRawMarkdown()
    
    state SanitizationProcess {
        [*] --> RegexFiltering
        RegexFiltering --> PreambleRemoval
        PreambleRemoval --> CodeFenceStripping
        CodeFenceStripping --> SpacingNormalization
        SpacingNormalization --> [*]
    }
    
    MarkdownInputted --> SanitizationProcess: cleanAiSymbols()
    SanitizationProcess --> AutoMapping: parseCleanBlocks()
    
    AutoMapping --> Synchronized: Secciones Rellenadas en Estado Local
    
    Synchronized --> GeneratingDocx: handleGenerateDocx()
    GeneratingDocx --> CompressingZip: injectAndSaveDocx()
    CompressingZip --> DownloadReady: Blob DEFLATE Nivel 9 Generado
    
    DownloadReady --> Synchronized: FileSaver ejecuta descarga
    Synchronized --> Idle: handleResetAll()
```

---

## 🛠️ Technology Stack

### Frontend & Core
- **React 19** ([`react`](https://react.dev/), [`react-dom`](https://react.dev/)): Biblioteca de interfaz basada en componentes declarativos y renderizado reactivo.
- **Vite 8** ([`vite`](https://vitejs.dev/)): Servidor de desarrollo ultrarrápido y empaquetador basado en ESM y Rollup.
- **Vanilla CSS (Modular Design System)**: Estilos puros con variables CSS (`--primary`, `--bg-main`, `--glass-bg`), temas claro/oscuro dinámicos y clases glassmorphism.

### Processing Engines & Binary Tooling
- **JSZip 3.10** ([`jszip`](https://stuk.github.io/jszip/)): Motor de bajo nivel para lectura, manipulación y empaquetado del archivo binario ZIP OpenXML en el navegador.
- **DOMParser & XMLSerializer (Web APIs)**: Parseo, mutación y serialización directa de documentos XML (`application/xml`).
- **Docx 9.7** ([`docx`](https://docx.js.org/)): Motor programático alternativo para generación estructurada de documentos Word desde cero.
- **Mammoth 1.12** ([`mammoth`](https://github.com/mwilliamson/mammoth.js)): Conversor y extractor semántico de documentos `.docx` a HTML/AST.
- **XML2JS 0.6** ([`xml2js`](https://github.com/Leonidas-from-XIV/node-xml2js)): Utilidad de análisis y transformación XML.

### UI Enhancements & Utilities
- **Lucide React 1.35** ([`lucide-react`](https://lucide.dev/)): Conjunto de iconos vectoriales limpios y consistentes.
- **File-Saver 2.0** ([`file-saver`](https://github.com/eligrey/FileSaver.js)): Disparador de descarga de blobs en el sistema de archivos del cliente.
- **Canvas-Confetti 1.9** ([`canvas-confetti`](https://www.npmjs.com/package/canvas-confetti)): Micro-animaciones de retroalimentación en la exportación exitosa.

---

## 📁 Project Structure

```text
Limpiador-de-Texto/
├── index.html                     # Punto de entrada HTML con viewport y metadatos SEO
├── package.json                   # Dependencias, scripts y configuración de empaquetado
├── vite.config.js                 # Configuración de compilación Vite y plugin de React
├── src/
│   ├── main.jsx                   # Montaje raíz de la aplicación React en el DOM
│   ├── App.jsx                    # Orquestador del estado global, coordinando parser, UI y exportación
│   ├── index.css                  # Sistema de diseño con variables, paleta de colores y temas
│   ├── components/
│   │   ├── Header.jsx             # Barra superior con selector de temas, estadísticas y carga de muestras
│   │   ├── DocxUploader.jsx       # Zona de carga y visualizador en árbol de la estructura de plantilla
│   │   ├── MarkdownInput.jsx      # Editor de texto original, visor sanitizado y estadísticas de depuración
│   │   ├── DocumentViewer.jsx     # Emulador visual de pliego Word (Portada, Índice, Secciones y Descarga)
│   │   ├── StructureMapper.jsx    # Mapeador de secciones y vinculador de variables personalizadas
│   │   └── CleanerSettingsModal.jsx # Modal interactivo de configuración de filtros de depuración IA
│   └── utils/
│       ├── aiCleaner.js           # Motor de sanitización de artefactos de IA y parser de bloques AST
│       ├── docxOpenXmlEngine.js   # Motor de inyección in-place en memoria para archivos OpenXML (.docx)
│       ├── docxParser.js          # Parser estructural basado en Mammoth para extracción semántica
│       ├── docxGenerator.js       # Generador alternativo standalone utilizando la librería docx
│       └── templateSamples.js     # Datos de prueba preconfigurados con estructura institucional INACAP
└── README.md                      # Documentación técnica del proyecto
```

---

## 💻 Installation & Local Development

### Requisitos Previos
- **Node.js**: v18.0.0 o superior
- **npm**: v9.0.0 o superior (o gestor compatible: `pnpm`, `yarn`)

### Pasos de Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/Bastianindex/Limpiador-de-Texto.git
   cd Limpiador-de-Texto
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Ejecutar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   La aplicación estará disponible de inmediato en `http://localhost:5173`.

4. **Compilar para producción:**
   ```bash
   npm run build
   ```
   Genera el bundle optimizado y minificado en la carpeta `dist/`.

---

## 📖 Usage Workflow

1. **Cargar la Plantilla Base (.docx)**:
   - Arrastra tu archivo Word institucional/corporativo al panel izquierdo o haz clic en **"Probar Ejemplo"** para cargar la plantilla precargada de Proyecto de Título.
2. **Ingresar el Contenido Markdown o Texto de IA**:
   - Pega tu texto crudo en el panel central. El motor de sanitización eliminará automáticamente asteriscos, comentarios, fences de código y preámbulos.
3. **Ajustar Filtros de IA (Opcional)**:
   - Haz clic en **"Filtros IA"** para personalizar las reglas heurísticas activas según tus necesidades.
4. **Completar Metadatos de Portada y Verificar Secciones**:
   - En el panel derecho, verifica cómo se renderiza la portada institucional, el índice y los párrafos inyectados.
5. **Generar y Descargar**:
   - Asigna un nombre al archivo y presiona **"Descargar .docx Idéntico"**. El motor inyectará el contenido y descargará el archivo manteniendo el 100% de la identidad gráfica original.

---

## 🗺️ Roadmap

- [ ] **Soporte para Inserción de Tablas en OpenXML In-Place**: Reemplazo y generación dinámica de nodos `<w:tbl>` manteniendo el formato de celda de la plantilla.
- [ ] **Conversión de Ecuaciones LaTeX a OMML**: Transformación matemática de sintaxis `$$...$$` a formato nativo de ecuaciones de Word (*Office MathML*).
- [ ] **Exportación Multi-Formato**: Generación simultánea de versión PDF mediante WebAssembly (*LibreOffice WASM / Chromium Headless*).
- [ ] **Soporte para Mapeo Condicional Dinámico**: Reglas visuales para omitir o duplicar secciones completas según el contenido provisto.

---

## 👤 Author

**Bastián Martínez**  
- **GitHub:** [@Bastianindex](https://github.com/Bastianindex)
- **Repositorio del Proyecto:** [https://github.com/Bastianindex/Limpiador-de-Texto](https://github.com/Bastianindex/Limpiador-de-Texto)
