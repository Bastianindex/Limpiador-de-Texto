# Markdown to DOCX Styler & Converter 📄✨

Una aplicación web moderna e interactiva diseñada para transformar contenido en **Markdown** a documentos **Microsoft Word (.docx)** estilizados y profesionales, permitiendo mapeo de estructura, personalización de plantillas OpenXML y limpieza de formato asistida.

---

## 🚀 Características Principales

- **Conversión Markdown a DOCX**: Transforma encabezados, listas, tablas, citas, bloques de código y texto con formato enriquecido.
- **Motor OpenXML**: Inyección y manipulación precisa de estilos XML de Word (fuentes, colores, espaciados, bordes y márgenes).
- **Mapeo de Estructura**: Visualiza y mapea la jerarquía de títulos y secciones de tu documento.
- **Limpiador y Formateador**: Herramientas integradas para normalizar espacios, corregir sangrías y preparar el texto antes de la exportación.
- **Vista Previa en Tiempo Real**: Visualización interactiva del documento renderizado.
- **Interfaz Moderna**: Diseñada con una estética moderna, limpia y modo oscuro.

---

## 🏛️ Arquitectura Visual y Flujo del Sistema

La interfaz está construida bajo una arquitectura modular y reactiva orientada a la experiencia de usuario en tiempo real:

```mermaid
graph TD
    subgraph UI ["🎨 Capa Visual (Interfaz de Usuario)"]
        H["Header & Toolbar<br/>(Plantillas, Limpieza y Exportación)"]
        subgraph Workspace ["Panel de Trabajo Principal"]
            MI["MarkdownInput<br/>(Editor y Limpiador en Vivo)"]
            SM["StructureMapper & DocxUploader<br/>(Mapeo de Jerarquía y Plantillas)"]
            DV["DocumentViewer<br/>(Previsualización en Tiempo Real y Estilos)"]
        end
        CSM["CleanerSettingsModal<br/>(Ajustes Avanzados de Limpieza)"]
    end

    subgraph Core ["⚙️ Capa de Procesamiento y Motores"]
        AIC["aiCleaner.js<br/>(Normalización y Sanitización)"]
        DOP["docxOpenXmlEngine.js & docxParser.js<br/>(Manipulación OpenXML y Estilos)"]
        DGEN["docxGenerator.js<br/>(Compilador DOCX y JSZip)"]
    end

    subgraph Output ["📄 Salida Final"]
        DOCX["Documento Word (.docx) Estilizado"]
    end

    H --> Workspace
    MI --> AIC
    AIC --> MI
    MI --> SM
    SM --> DV
    DV --> DOP
    DOP --> DGEN
    DGEN --> DOCX
    CSM -.-> AIC
```

### 🧩 Desglose de Componentes Visuales

| Componente | Responsabilidad Visual / Funcional |
| :--- | :--- |
| **`Header`** | Barra de herramientas superior con selector de temas/plantillas, acciones de limpieza rápida y botón de exportación. |
| **`MarkdownInput`** | Panel editor con resaltado, estadísticas en vivo (palabras, caracteres) y herramientas de formateo rápido. |
| **`StructureMapper`** | Visualizador de estructura de árbol para mapear encabezados (`H1`, `H2`, `H3`), listas y tablas. |
| **`DocxUploader`** | Área drag-and-drop para cargar y reutilizar estilos de plantillas `.docx` existentes. |
| **`DocumentViewer`** | Lienzo de visualización estilo hoja A4/Carta con renderizado fiel de fuentes, márgenes y colores. |
| **`CleanerSettingsModal`** | Modal interactivo para configurar reglas de sanitización, regex y eliminación de artefactos. |

---

## 🛠️ Tecnologías Utilizadas

- **React 18** + **Vite**
- **Vanilla CSS** con sistema de diseño modular
- **JSZip** & **OpenXML Processing**
- **Lucide Icons**

---

## 💻 Instalación y Ejecución Local

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/Bastianindex/Limpiador-de-Texto.git
   cd Limpiador-de-Texto
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Compilar para producción:**
   ```bash
   npm run build
   ```

---

## 👤 Autor

- **GitHub:** [@Bastianindex](https://github.com/Bastianindex)
