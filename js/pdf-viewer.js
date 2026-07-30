// PDF Viewer personalizado para PHOTOTRIP
class PhotoTripViewer {
  constructor(containerId, pdfUrl) {
    this.container = document.getElementById(containerId);
    this.pdfUrl = pdfUrl;
    this.pdfDoc = null;
    this.currentPage = 1;
    this.totalPages = 0;
    this.scale = 1.5;
    
    this.init();
  }

  async init() {
    // Cargar PDF.js
    await this.loadPDFJS();
    
    // Crear estructura HTML
    this.createViewerUI();
    
    // Cargar el PDF
    await this.loadPDF();
  }

  async loadPDFJS() {
    return new Promise((resolve, reject) => {
      if (window.pdfjsLib) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  createViewerUI() {
    this.container.innerHTML = `
      <div class="pdf-viewer">
        <div class="pdf-controls">
          <button class="pdf-btn" id="prev-page-${this.container.id}" title="Página anterior">
            ← Anterior
          </button>
          <span class="pdf-page-info">
            Página <span id="page-num-${this.container.id}">1</span> / <span id="page-count-${this.container.id}">--</span>
          </span>
          <button class="pdf-btn" id="next-page-${this.container.id}" title="Página siguiente">
            Siguiente →
          </button>
        </div>
        <div class="pdf-canvas-container">
          <canvas id="pdf-canvas-${this.container.id}"></canvas>
        </div>
        <div class="pdf-zoom-controls">
          <button class="pdf-btn" id="zoom-out-${this.container.id}">🔍-</button>
          <button class="pdf-btn" id="zoom-in-${this.container.id}">🔍+</button>
          <button class="pdf-btn" id="fullscreen-${this.container.id}">⛶ Pantalla completa</button>
        </div>
      </div>
    `;

    // Event listeners
    document.getElementById(`prev-page-${this.container.id}`).addEventListener('click', () => this.prevPage());
    document.getElementById(`next-page-${this.container.id}`).addEventListener('click', () => this.nextPage());
    document.getElementById(`zoom-in-${this.container.id}`).addEventListener('click', () => this.zoomIn());
    document.getElementById(`zoom-out-${this.container.id}`).addEventListener('click', () => this.zoomOut());
    document.getElementById(`fullscreen-${this.container.id}`).addEventListener('click', () => this.toggleFullscreen());
  }

  async loadPDF() {
    try {
      const loadingTask = pdfjsLib.getDocument(this.pdfUrl);
      this.pdfDoc = await loadingTask.promise;
      this.totalPages = this.pdfDoc.numPages;
      
      document.getElementById(`page-count-${this.container.id}`).textContent = this.totalPages;
      
      this.renderPage(this.currentPage);
    } catch (error) {
      console.error('Error cargando PDF:', error);
      this.container.innerHTML = '<p style="text-align: center; color: #c0392b;">Error al cargar el PDF. Por favor, intenta más tarde.</p>';
    }
  }

  async renderPage(pageNum) {
    const page = await this.pdfDoc.getPage(pageNum);
    const canvas = document.getElementById(`pdf-canvas-${this.container.id}`);
    const ctx = canvas.getContext('2d');

    const viewport = page.getViewport({ scale: this.scale });
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: ctx,
      viewport: viewport
    };

    await page.render(renderContext).promise;
    
    document.getElementById(`page-num-${this.container.id}`).textContent = pageNum;
  }

  prevPage() {
    if (this.currentPage <= 1) return;
    this.currentPage--;
    this.renderPage(this.currentPage);
  }

  nextPage() {
    if (this.currentPage >= this.totalPages) return;
    this.currentPage++;
    this.renderPage(this.currentPage);
  }

  zoomIn() {
    this.scale += 0.25;
    this.renderPage(this.currentPage);
  }

  zoomOut() {
    if (this.scale <= 0.5) return;
    this.scale -= 0.25;
    this.renderPage(this.currentPage);
  }

  toggleFullscreen() {
    const viewer = this.container.querySelector('.pdf-viewer');
    if (!document.fullscreenElement) {
      viewer.requestFullscreen().catch(err => {
        console.log('Error al intentar pantalla completa:', err);
      });
    } else {
      document.exitFullscreen();
    }
  }
}

// Función para inicializar visores automáticamente
function initPDFViewers() {
  const viewers = document.querySelectorAll('[data-pdf]');
  viewers.forEach((container, index) => {
    const pdfUrl = container.getAttribute('data-pdf');
    const viewerId = `pdf-viewer-${index}`;
    container.id = viewerId;
    new PhotoTripViewer(viewerId, pdfUrl);
  });
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPDFViewers);
} else {
  initPDFViewers();
}