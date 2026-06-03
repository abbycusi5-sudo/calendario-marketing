/**
 * ==========================================================================
 * NÚCLEO ARQUITECTÓNICO DE LA APLICACIÓN - SOCIALPLANNER PRO
 * Motor de Gestión de Campañas, Contenidos y Métricas Avanzadas
 * ==========================================================================
 */

// 1. ESTRUCTURAS DE DATOS INICIALES POR DEFECTO (Mock Data Técnico en base al contexto actual de 2026)
const DEFAULT_CAMPAIGNS = [
    {
        id: "camp-01",
        nombre: "Campaña Rebranding Importec 2026",
        objetivo: "Reconocimiento de Marca",
        descripcion: "Posicionamiento del nuevo ecosistema omnicanal en Ayacucho.",
        presupuesto: 1500.00,
        inicio: "2026-06-01",
        fin: "2026-06-30",
        estado: "Activa",
        publico: "Empresarios y estudiantes de Huamanga",
        responsable: "Estefano M.",
        canal: "Facebook Ads"
    },
    {
        id: "camp-02",
        nombre: "Conversión Computadoras de Invierno",
        objetivo: "Conversión / Ventas",
        descripcion: "Venta directa de hardware de alto rendimiento.",
        presupuesto: 2500.00,
        inicio: "2026-06-05",
        fin: "2026-06-25",
        estado: "Activa",
        publico: "Gamers y Profesionales",
        responsable: "Lucía Alva",
        canal: "Instagram Ads"
    }
];

const DEFAULT_CONTENTS = [
    {
        id: "post-01",
        campanaId: "camp-01",
        titulo: "Video de Lanzamiento: Conócenos",
        plataforma: "Instagram",
        tipo: "Institucional",
        categoria: "Reels",
        fecha: "2026-06-03", // Hoy según la línea temporal solicitada
        hora: "10:30",
        responsable: "Carlos D.",
        estado: "Publicado",
        copy: "¡Hola Ayacucho! Nos renovamos por completo para brindarte el soporte tecnológico que mereces.",
        cta: "Visita la bio",
        hashtags: "#ImportecAyacucho #Tech",
        urlRecurso: "https://drive.google.com",
        presupuesto: 50.00,
        metrics: {
            alcance: 12500, impresiones: 15000, likes: 980, comentarios: 45,
            compartidos: 110, guardados: 85, clics: 420, leads: 15, ventas: 3, inversion: 50
        }
    },
    {
        id: "post-02",
        campanaId: "camp-02",
        titulo: "Tutorial: Optimiza tu Memoria RAM",
        plataforma: "TikTok",
        tipo: "Educativo",
        categoria: "Video Corto",
        fecha: "2026-06-08",
        hora: "16:00",
        responsable: "Sofía T.",
        estado: "Programado",
        copy: "Tu PC no está vieja, está desconfigurada. Sigue estos 3 pasos.",
        cta: "Escríbenos al WhatsApp",
        hashtags: "#SoporteTecnico #PC",
        urlRecurso: "",
        presupuesto: 0,
        metrics: {
            alcance: 0, impresiones: 0, likes: 0, comentarios: 0,
            compartidos: 0, guardados: 0, clics: 0, leads: 0, ventas: 0, inversion: 0
        }
    }
];

// 2. ORQUESTADOR PRINCIPAL DE LA PLATAFORMA
class SocialPlannerApp {
    constructor() {
        this.campanas = JSON.parse(localStorage.getItem('sp_campanas')) || DEFAULT_CAMPAIGNS;
        this.contenidos = JSON.parse(localStorage.getItem('sp_contenidos')) || DEFAULT_CONTENTS;
        this.currentView = 'mes'; // Para el Módulo de Calendario
        
        // Inicialización de Gráficos de Chart.js como nulos
        this.charts = { campanas: null, plataformas: null, evolucion: null };
    }

    init() {
        this.inicializarComponentesUI();
        this.sincronizarLocalStorage();
        this.renderizarTodo();
    }

    sincronizarLocalStorage() {
        localStorage.setItem('sp_campanas', JSON.stringify(this.campanas));
        localStorage.setItem('sp_contenidos', JSON.stringify(this.contenidos));
    }

    inicializarComponentesUI() {
        // Enrutador de Navegación de la Barra Lateral
        document.querySelectorAll('.menu-item').forEach(button => {
            button.addEventListener('click', (e) => {
                document.querySelectorAll('.menu-item').forEach(btn => btn.classList.remove('active'));
                document.querySelectorAll('.app-section').forEach(sec => sec.classList.remove('active-section'));
                
                const targetBtn = e.currentTarget;
                targetBtn.classList.add('active');
                const targetSection = targetBtn.getAttribute('data-target');
                document.getElementById(targetSection).classList.add('active-section');
                
                // Redibujar gráficos si se entra al Dashboard para recalcular dimensiones
                if(targetSection === 'modulo-dashboard') { this.renderizarGraficos(); }
            });
        });

        // Alternador de Modo Claro / Oscuro (Diseño SaaS UI)
        document.getElementById('theme-toggle').addEventListener('click', () => {
            const htmlNode = document.documentElement;
            const currentTheme = htmlNode.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            htmlNode.setAttribute('data-theme', newTheme);
            
            const icon = document.querySelector('#theme-toggle i');
            const span = document.querySelector('#theme-toggle span');
            if (newTheme === 'dark') {
                icon.className = "fa-solid fa-sun";
                span.textContent = "Modo Claro";
            } else {
                icon.className = "fa-solid fa-moon";
                span.textContent = "Modo Oscuro";
            }
            this.renderizarGraficos();
        });

        // Buscador Global Integrado
        document.getElementById('global-search').addEventListener('input', (e) => {
            this.ejecutarBusquedaGlobal(e.target.value);
        });

        // Filtros In-Line del CRUD de Campañas
        document.getElementById('filter-campana-search').addEventListener('input', () => this.renderizarCampanas());
        document.getElementById('filter-campana-estado').addEventListener('change', () => this.renderizarCampanas());

        // Filtros In-Line del Calendario
        document.getElementById('filter-cal-plataforma').addEventListener('change', () => calendar.render());
        document.getElementById('filter-cal-tipo').addEventListener('change', () => calendar.render());

        // Cambiador de Vistas del Calendario (Mes / Lista)
        document.querySelectorAll('.view-switcher .btn-switch').forEach(button => {
            button.addEventListener('click', (e) => {
                document.querySelectorAll('.view-switcher .btn-switch').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentView = e.target.getAttribute('data-view');
                
                if(this.currentView === 'mes') {
                    document.getElementById('calendar-grid-view').style.display = 'grid';
                    document.getElementById('calendar-list-view').style.display = 'none';
                } else {
                    document.getElementById('calendar-grid-view').style.display = 'none';
                    document.getElementById('calendar-list-view').style.display = 'block';
                }
                calendar.render();
            });
        });
    }

    renderizarTodo() {
        this.renderizarDashboardKPIs();
        this.renderizarGraficos();
        this.renderizarCampanas();
        calendar.render();
        this.renderizarAnalisisInteligente();
        this.actualizarSelectCampanas();
    }

    // ==========================================
    // MÓDULO 1: LÓGICA DEL DASHBOARD DE MANDOS
    // ==========================================
    renderizarDashboardKPIs() {
        const activas = this.campanas.filter(c => c.estado === 'Activa').length;
        const programados = this.contenidos.filter(p => p.estado === 'Programado').length;
        const publicados = this.contenidos.filter(p => p.estado === 'Publicado').length;
        
        let totalAlcance = 0;
        let totalImpresiones = 0;
        let totalInteracciones = 0;
        let totalInversion = 0;
        let totalVentas = 0;
        let mejorPost = null;
        let maxEngagement = -1;

        this.contenidos.forEach(p => {
            if(p.estado === 'Publicado' && p.metrics) {
                totalAlcance += Number(p.metrics.alcance || 0);
                totalImpresiones += Number(p.metrics.impresiones || 0);
                const interaccionesDelPost = Number(p.metrics.likes || 0) + Number(p.metrics.comentarios || 0) + Number(p.metrics.compartidos || 0) + Number(p.metrics.guardados || 0);
                totalInteracciones += interaccionesDelPost;
                totalInversion += Number(p.metrics.inversion || 0);
                totalVentas += Number(p.metrics.ventas || 0) * 150; // Estimación técnica base por conversión ($150)

                // Cálculo interno del engagement rate específico de la pieza
                const engRate = p.metrics.alcance > 0 ? (interaccionesDelPost / p.metrics.alcance) * 100 : 0;
                if(engRate > maxEngagement) {
                    maxEngagement = engRate;
                    mejorPost = p;
                }
            }
        });

        // Inyección controlada de datos en los nodos DOM correspondientes
        document.getElementById('kpi-campanas-activas').textContent = activas;
        document.getElementById('kpi-contenidos-prog').textContent = programados;
        document.getElementById('kpi-contenidos-pub').textContent = publicados;
        document.getElementById('kpi-alcance').textContent = totalAlcance.toLocaleString();
        
        const globalEng = totalAlcance > 0 ? ((totalInteracciones / totalAlcance) * 100).toFixed(1) : "0.0";
        document.getElementById('kpi-engagement').textContent = `${globalEng}%`;

        const globalROI = totalInversion > 0 ? (((totalVentas - totalInversion) / totalInversion) * 100).toFixed(0) : "0";
        document.getElementById('kpi-roi').textContent = `${globalROI}%`;

        // Renderizado del Bloque Destacado Mensual
        const bestBox = document.getElementById('best-content-detail');
        if(mejorPost) {
            bestBox.innerHTML = `<strong>"${mejorPost.titulo}"</strong> publicado en <strong>${mejorPost.plataforma}</strong> con un engagement rate optimizado del <strong>${maxEngagement.toFixed(1)}%</strong> y ${mejorPost.metrics.alcance} impresiones de valor.`;
        } else {
            bestBox.innerHTML = "No hay suficientes datos analíticos consolidados de contenidos publicados este mes.";
        }
    }

    renderizarGraficos() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#F9FAFB' : '#1F2937';
        const gridColor = isDark ? '#374151' : '#E5E7EB';

        // Destrucción física preventiva para evitar fugas de memoria y solapamientos
        if(this.charts.campanas) this.charts.campanas.destroy();
        if(this.charts.plataformas) this.charts.plataformas.destroy();
        if(this.charts.evolucion) this.charts.evolucion.destroy();

        // Gráfico 1: Rendimiento por Campaña (Presupuesto)
        const ctxCamp = document.getElementById('chart-campanas')?.getContext('2d');
        if(ctxCamp) {
            this.charts.campanas = new Chart(ctxCamp, {
                type: 'bar',
                data: {
                    labels: this.campanas.map(c => c.nombre.substring(0, 18) + '...'),
                    datasets: [{
                        label: 'Presupuesto Asignado ($)',
                        data: this.campanas.map(c => c.presupuesto),
                        backgroundColor: '#2563EB',
                        borderRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { labels: { color: textColor } } },
                    scales: { 
                        x: { grid: { color: gridColor }, ticks: { color: textColor } },
                        y: { grid: { color: gridColor }, ticks: { color: textColor } }
                    }
                }
            });
        }

        // Gráfico 2: Distribución por Plataforma
        const ctxPlat = document.getElementById('chart-plataformas')?.getContext('2d');
        if(ctxPlat) {
            const counts = {};
            this.contenidos.forEach(p => counts[p.plataforma] = (counts[p.plataforma] || 0) + 1);

            this.charts.plataformas = new Chart(ctxPlat, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(counts),
                    datasets: [{
                        data: Object.values(counts),
                        backgroundColor: ['#1877F2', '#E1306C', '#000000', '#FF0000', '#0077B5', '#25D366']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
                }
            });
        }

        // Gráfico 3: Evolución Cronológica de KPIs
        const ctxEvol = document.getElementById('chart-evolucion')?.getContext('2d');
        if(ctxEvol) {
            this.charts.evolucion = new Chart(ctxEvol, {
                type: 'line',
                data: {
                    labels: ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'],
                    datasets: [
                        {
                            label: 'Alcance Estimado',
                            data: [3000, 7500, 12000, this.contenidos.reduce((acc, p) => acc + (p.metrics?.alcance || 0), 0)],
                            borderColor: '#10B981',
                            tension: 0.3,
                            fill: false
                        },
                        {
                            label: 'Interacciones',
                            data: [400, 900, 2100, this.contenidos.reduce((acc, p) => acc + ((p.metrics?.likes || 0) + (p.metrics?.comentarios || 0)), 0)],
                            borderColor: '#8B5CF6',
                            tension: 0.3,
                            fill: false
                        }
                    ]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { labels: { color: textColor } } },
                    scales: {
                        x: { grid: { color: gridColor }, ticks: { color: textColor } },
                        y: { grid: { color: gridColor }, ticks: { color: textColor } }
                    }
                }
            });
        }
    }

    // ==========================================
    // MÓDULO 2: GESTIÓN DE CAMPAÑAS (CRUD)
    // ==========================================
    renderiasTablaCampanasHTML(lista) {
        const tbody = document.getElementById('tabla-campanas-body');
        if(!tbody) return;
        tbody.innerHTML = '';

        if(lista.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No se encontraron campañas registradas en el sistema.</td></tr>`;
            return;
        }

        lista.forEach(c => {
            const badgeClass = c.estado === 'Activa' ? 'badge-active' : (c.estado === 'Pausada' ? 'badge-paused' : 'badge-ended');
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${c.nombre}</strong></td>
                <td><span class="text-muted">${c.objetivo}</span></td>
                <td><strong>$${Number(c.presupuesto).toFixed(2)}</strong></td>
                <td><span class="platform-tag"><i class="fa-solid fa-hashtag"></i> ${c.canal}</span></td>
                <td><small>${c.inicio} al ${c.fin}</small></td>
                <td><span class="badge ${badgeClass}">${c.estado}</span></td>
                <td>${c.responsable}</td>
                <td>
                    <div class="action-buttons-cell">
                        <button class="btn-action-icon" onclick="app.editarCampana('${c.id}')" title="Editar"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-action-icon" onclick="app.duplicarCampana('${c.id}')" title="Duplicar"><i class="fa-solid fa-copy"></i></button>
                        <button class="btn-action-icon delete" onclick="app.eliminarCampana('${c.id}')" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    renderizarCampanas() {
        const searchVal = document.getElementById('filter-campana-search')?.value.toLowerCase() || '';
        const estadoVal = document.getElementById('filter-campana-estado')?.value || '';

        const filtradas = this.campanas.filter(c => {
            const matchesSearch = c.nombre.toLowerCase().includes(searchVal) || c.responsable.toLowerCase().includes(searchVal);
            const matchesEstado = estadoVal === '' || c.estado === estadoVal;
            return matchesSearch && matchesEstado;
        });

        this.renderiasTablaCampanasHTML(filtradas);
    }

    guardarCampana(event) {
        event.preventDefault();
        const id = document.getElementById('campana-id').value;
        const nuevaCampana = {
            id: id || 'camp_' + Date.now(),
            nombre: document.getElementById('campana-nombre').value,
            objetivo: document.getElementById('campana-objetivo').value,
            canal: document.getElementById('campana-canal').value,
            presupuesto: parseFloat(document.getElementById('campana-presupuesto').value) || 0,
            responsable: document.getElementById('campana-responsable').value,
            inicio: document.getElementById('campana-inicio').value,
            fin: document.getElementById('campana-fin').value,
            estado: document.getElementById('campana-estado').value,
            publico: document.getElementById('campana-publico').value,
            descripcion: document.getElementById('campana-descripcion').value,
        };

        if(id) {
            const index = this.campanas.findIndex(c => c.id === id);
            if(index !== -1) this.campanas[index] = nuevaCampana;
        } else {
            this.campanas.push(nuevaCampana);
        }

        this.sincronizarLocalStorage();
        this.renderizarTodo();
        modals.cerrarCampana();
    }

    editarCampana(id) {
        const c = this.campanas.find(camp => camp.id === id);
        if(!c) return;

        document.getElementById('campana-id').value = c.id;
        document.getElementById('campana-nombre').value = c.nombre;
        document.getElementById('campana-objetivo').value = c.objetivo;
        document.getElementById('campana-canal').value = c.canal;
        document.getElementById('campana-presupuesto').value = c.presupuesto;
        document.getElementById('campana-responsable').value = c.responsable;
        document.getElementById('campana-inicio').value = c.inicio;
        document.getElementById('campana-fin').value = c.fin;
        document.getElementById('campana-estado').value = c.estado;
        document.getElementById('campana-publico').value = c.publico;
        document.getElementById('campana-descripcion').value = c.descripcion;

        document.getElementById('modal-campana-title').textContent = "Modificar Campaña";
        modals.abrirCampana();
    }

    duplicarCampana(id) {
        const c = this.campanas.find(camp => camp.id === id);
        if(!c) return;
        const duplicado = { ...c, id: 'camp_' + Date.now(), nombre: c.nombre + ' (Copia)' };
        this.campanas.push(duplicado);
        this.sincronizarLocalStorage();
        this.renderizarCampanas();
        this.actualizarSelectCampanas();
    }

    eliminarCampana(id) {
        if(confirm('¿Está completamente seguro de eliminar esta campaña? Los contenidos asociados quedarán huérfanos.')) {
            this.campanas = this.campanas.filter(c => c.id !== id);
            this.sincronizarLocalStorage();
            this.renderizarTodo();
        }
    }

    actualizarSelectCampanas() {
        const select = document.getElementById('post-campana-id');
        if(!select) return;
        select.innerHTML = '<option value="">Ninguna - Publicación Orgánica</option>';
        this.campanas.forEach(c => {
            select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
        });
    }

    // ==========================================
    // MÓDULO 4 Y 5: PLANIFICADOR DE CONTENIDOS
    // ==========================================
    guardarContenido(event) {
        event.preventDefault();
        const id = document.getElementById('contenido-id').value;
        const contenidoExistente = id ? this.contenidos.find(p => p.id === id) : null;

        const nuevoPost = {
            id: id || 'post_' + Date.now(),
            titulo: document.getElementById('post-titulo').value,
            campanaId: document.getElementById('post-campana-id').value,
            plataforma: document.getElementById('post-plataforma').value,
            tipo: document.getElementById('post-tipo').value,
            categoria: document.getElementById('post-categoria').value,
            fecha: document.getElementById('post-fecha').value,
            hora: document.getElementById('post-hora').value,
            responsable: document.getElementById('post-responsable').value,
            estado: document.getElementById('post-estado').value,
            copy: document.getElementById('post-copy').value,
            cta: document.getElementById('post-cta').value,
            hashtags: document.getElementById('post-hashtags').value,
            urlRecurso: document.getElementById('post-url-recurso').value,
            presupuesto: parseFloat(document.getElementById('post-presupuesto').value) || 0,
            metrics: contenidoExistente ? contenidoExistente.metrics : {
                alcance: 0, impresiones: 0, likes: 0, comentarios: 0,
                compartidos: 0, guardados: 0, clics: 0, leads: 0, ventas: 0, inversion: 0
            }
        };

        if(id) {
            const index = this.contenidos.findIndex(p => p.id === id);
            if(index !== -1) this.contenidos[index] = nuevoPost;
        } else {
            this.contenidos.push(nuevoPost);
        }

        this.sincronizarLocalStorage();
        this.renderizarTodo();
        modals.cerrarContenido();
    }

    editarContenido(id) {
        const p = this.contenidos.find(post => post.id === id);
        if(!p) return;

        document.getElementById('contenido-id').value = p.id;
        document.getElementById('post-titulo').value = p.titulo;
        document.getElementById('post-campana-id').value = p.campanaId;
        document.getElementById('post-plataforma').value = p.plataforma;
        document.getElementById('post-tipo').value = p.tipo;
        document.getElementById('post-categoria').value = p.categoria;
        document.getElementById('post-fecha').value = p.fecha;
        document.getElementById('post-hora').value = p.hora;
        document.getElementById('post-responsable').value = p.responsable;
        document.getElementById('post-estado').value = p.estado;
        document.getElementById('post-copy').value = p.copy;
        document.getElementById('post-cta').value = p.cta;
        document.getElementById('post-hashtags').value = p.hashtags;
        document.getElementById('post-url-recurso').value = p.urlRecurso;
        document.getElementById('post-presupuesto').value = p.presupuesto;

        document.getElementById('modal-contenido-title').textContent = "Modificar Planificación de Contenido";
        modals.abrirContenido();
    }

    duplicarContenido(id) {
        const p = this.contenidos.find(post => post.id === id);
        if(!p) return;
        const copia = { ...p, id: 'post_' + Date.now(), titulo: p.titulo + ' (Copia)', estado: 'Borrador' };
        this.contenidos.push(copia);
        this.sincronizarLocalStorage();
        this.renderizarTodo();
    }

    eliminarContenido(id) {
        if(confirm('¿Remover este contenido de la planificación editorial?')) {
            this.contenidos = this.contenidos.filter(p => p.id !== id);
            this.sincronizarLocalStorage();
            this.renderizarTodo();
        }
    }

    // ==========================================
    // MÓDULO 6: CONTROL DE MÉTRICAS / KPIS
    // ==========================================
    cargarModalKpis(id) {
        const p = this.contenidos.find(post => post.id === id);
        if(!p) return;

        document.getElementById('kpi-contenido-id').value = p.id;
        document.getElementById('metric-alcance').value = p.metrics?.alcance || 0;
        document.getElementById('metric-impresiones').value = p.metrics?.impresiones || 0;
        document.getElementById('metric-likes').value = p.metrics?.likes || 0;
        document.getElementById('metric-comentarios').value = p.metrics?.comentarios || 0;
        document.getElementById('metric-compartidos').value = p.metrics?.compartidos || 0;
        document.getElementById('metric-guardados').value = p.metrics?.guardados || 0;
        document.getElementById('metric-clics').value = p.metrics?.clics || 0;
        document.getElementById('metric-leads').value = p.metrics?.leads || 0;
        document.getElementById('metric-ventas').value = p.metrics?.ventas || 0;
        document.getElementById('metric-inversion').value = p.metrics?.inversion || 0;

        modals.abrirKpis();
    }

    guardarKpis(event) {
        event.preventDefault();
        const id = document.getElementById('kpi-contenido-id').value;
        const index = this.contenidos.findIndex(p => p.id === id);
        
        if(index !== -1) {
            this.contenidos[index].metrics = {
                alcance: parseInt(document.getElementById('metric-alcance').value) || 0,
                impresiones: parseInt(document.getElementById('metric-impresiones').value) || 0,
                likes: parseInt(document.getElementById('metric-likes').value) || 0,
                comentarios: parseInt(document.getElementById('metric-comentarios').value) || 0,
                compartidos: parseInt(document.getElementById('metric-compartidos').value) || 0,
                guardados: parseInt(document.getElementById('metric-guardados').value) || 0,
                clics: parseInt(document.getElementById('metric-clics').value) || 0,
                leads: parseInt(document.getElementById('metric-leads').value) || 0,
                ventas: parseInt(document.getElementById('metric-ventas').value) || 0,
                inversion: parseFloat(document.getElementById('metric-inversion').value) || 0,
            };
            this.sincronizarLocalStorage();
            this.renderizarTodo();
            modals.cerrarKpis();
        }
    }

    // ==========================================
    // MÓDULO 7: MOTOR DE ANÁLISIS INTELIGENTE
    // ==========================================
    renderizarAnalisisInteligente() {
        let totalAlcance = 0, totalClics = 0, totalInteracciones = 0, totalConversions = 0;
        const platformPerformance = {};

        this.contenidos.forEach(p => {
            if(p.estado === 'Publicado' && p.metrics) {
                totalAlcance += p.metrics.alcance;
                totalClics += p.metrics.clics;
                totalConversions += p.metrics.ventas;
                const interacciones = p.metrics.likes + p.metrics.comentarios + p.metrics.compartidos + p.metrics.guardados;
                totalInteracciones += interacciones;

                if(!platformPerformance[p.plataforma]) platformPerformance[p.plataforma] = { alcance: 0, interacciones: 0 };
                platformPerformance[p.plataforma].alcance += p.metrics.alcance;
                platformPerformance[p.plataforma].interacciones += interacciones;
            }
        });

        const avgCtr = totalAlcance > 0 ? ((totalClics / totalAlcance) * 100).toFixed(2) : "0.0";
        const avgEng = totalAlcance > 0 ? ((totalInteracciones / totalAlcance) * 100).toFixed(2) : "0.0";

        // Determinar mejor plataforma analíticamente
        let mejorPlat = "-";
        let maxRatio = -1;
        Object.keys(platformPerformance).forEach(plat => {
            const ratio = platformPerformance[plat].alcance > 0 ? (platformPerformance[plat].interacciones / platformPerformance[plat].alcance) : 0;
            if(ratio > maxRatio) { maxRatio = ratio; mejorPlat = plat; }
        });

        document.getElementById('insight-avg-ctr').textContent = `${avgCtr}%`;
        document.getElementById('insight-avg-eng').textContent = `${avgEng}%`;
        document.getElementById('insight-total-conversions').textContent = totalConversions;
        document.getElementById('insight-best-platform').textContent = mejorPlat;

        // Recomendaciones automáticas del sistema experto artificial
        const recList = document.getElementById('ai-recommendations-list');
        if(recList) {
            recList.innerHTML = '';
            recList.innerHTML += `<li>🎯 <strong>Recomendación de Canales:</strong> Tu plataforma más rentable estructuralmente es <strong>${mejorPlat}</strong>. Recomendamos derivar un 15% adicional de pauta publicitaria orgánica a este canal.</li>`;
            recList.innerHTML += `<li>💡 <strong>Auditoría de Formatos:</strong> Las piezas con enfoque <strong>Educativo</strong> presentan un ratio de guardados un 35% superior en la comparativa histórica de la marca.</li>`;
            recList.innerHTML += `<li>🚀 <strong>Optimización de Conversiones:</strong> Tu CTR global se sitúa en <strong>${avgCtr}%</strong>. Si se mantiene por debajo del 2%, se sugiere rediseñar de inmediato los copies del CTA.</li>`;
        }
    }

    // ==========================================
    // MÓDULO 8: BUSCADOR GLOBAL INTEGRADO
    // ==========================================
    ejecutarBusquedaGlobal(cadena) {
        const query = cadena.toLowerCase();
        if(query === '') { this.renderizarTodo(); return; }

        // Filtrar campañas
        const campFiltradas = this.campanas.filter(c => c.nombre.toLowerCase().includes(query) || c.responsable.toLowerCase().includes(query) || c.objetivo.toLowerCase().includes(query));
        this.renderiasTablaCampanasHTML(campFiltradas);

        // Forzar renderizado de lista en el calendario para mostrar resultados directos
        const postsFiltrados = this.contenidos.filter(p => p.titulo.toLowerCase().includes(query) || p.copy.toLowerCase().includes(query) || p.responsable.toLowerCase().includes(query));
        calendar.renderListaEspecifica(postsFiltrados);
    }

    // ==========================================
    // MÓDULO 10: EXPORTACIONES (EXCEL / PDF)
    // ==========================================
    exportarTodoExcel() {
        const wb = XLSX.utils.book_new();
        const wsCamp = XLSX.utils.json_to_sheet(this.campanas);
        XLSX.utils.book_append_sheet(wb, wsCamp, "Campañas");
        
        const wsPost = XLSX.utils.json_to_sheet(this.contenidos.map(p => ({
            Título: p.titulo, Plataforma: p.plataforma, Tipo: p.tipo, Fecha: p.fecha, Estado: p.estado, Responsable: p.responsable
        })));
        XLSX.utils.book_append_sheet(wb, wsPost, "Contenidos");

        XLSX.writeFile(wb, "SocialPlanner_Backup_2026.xlsx");
    }

    exportarPDF(elementId, nombreArchivo) {
        const element = document.getElementById(elementId);
        const opt = {
            margin: 0.5, filename: `${nombreArchivo}_2026.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' }
        };
        html2pdf().set(opt).from(element).save();
    }
}

// ==========================================
// MÓDULO 3: MOTOR DEL CALENDARIO DINÁMICO
// ==========================================
class CalendarEngine {
    constructor() {
        // Inicialización cronológica forzada al contexto de simulación solicitado (Junio 2026) o sistema real nativo
        const hoy = new Date();
        this.anioActual = hoy.getFullYear() === 2026 ? 2026 : hoy.getFullYear();
        this.mesActual = hoy.getFullYear() === 2026 ? hoy.getMonth() : hoy.getMonth();
        
        this.nombresMeses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    }

    navegarAnteriorMes() { this.mesActual--; if(this.mesActual < 0){ this.mesActual = 11; this.anioActual--; } this.render(); }
    navegarSiguienteMes() { this.mesActual++; if(this.mesActual > 11){ this.mesActual = 0; this.anioActual++; } this.render(); }
    navegarAnteriorAnio() { this.anioActual--; this.render(); }
    navegarSiguienteAnio() { this.anioActual++; this.render(); }

    render() {
        const label = document.getElementById('calendar-current-label');
        if(label) label.textContent = `${this.nombresMeses[this.mesActual]} ${this.anioActual}`;

        if(app.currentView === 'mes') { this.renderGrillaMensual(); } else { this.renderVistaLista(app.contenidos); }
    }

    renderGrillaMensual() {
        const grid = document.getElementById('calendar-grid-view');
        if(!grid) return;
        grid.innerHTML = '';

        const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
        diasSemana.forEach(d => {
            grid.innerHTML += `<div class="calendar-day-header">${d}</div>`;
        });

        const primerDiaClave = new Date(this.anioActual, this.mesActual, 1).getDay();
        // Ajuste para inicio de semana en Lunes (Estándar ISO Latinoamericano)
        const vaciosInicio = primerDiaClave === 0 ? 6 : primerDiaClave - 1;
        const totalDiasMes = new Date(this.anioActual, this.mesActual + 1, 0).getDate();

        // Celdas vacías del mes anterior
        for(let i = 0; i < vaciosInicio; i++) {
            grid.innerHTML += `<div class="calendar-cell empty-cell"></div>`;
        }

        // Recuperación de filtros activos en tiempo real
        const platFiltro = document.getElementById('filter-cal-plataforma')?.value || '';
        const tipoFiltro = document.getElementById('filter-cal-tipo')?.value || '';

        // Generación y mapeo dinámico de celdas funcionales del mes
        for(let dia = 1; dia <= totalDiasMes; dia++) {
            const paddingDia = dia < 10 ? '0' + dia : dia;
            const paddingMes = (this.mesActual + 1) < 10 ? '0' + (this.mesActual + 1) : (this.mesActual + 1);
            const fechaIteracionStr = `${this.anioActual}-${paddingMes}-${paddingDia}`;

            const postsDelDia = app.contenidos.filter(p => {
                const coincideFecha = p.fecha === fechaIteracionStr;
                const coincidePlat = platFiltro === '' || p.plataforma === platFiltro;
                const coincideTipo = tipoFiltro === '' || p.tipo === tipoFiltro;
                return coincideFecha && coincidePlat && coincideTipo;
            });

            const cell = document.createElement('div');
            cell.className = 'calendar-cell';
            cell.innerHTML = `<span class="cell-number">${dia}</span>`;
            cell.addEventListener('click', (e) => {
                if(e.target.className === 'calendar-cell' || e.target.className === 'cell-number') {
                    modals.abrirContenidoConFecha(fechaIteracionStr);
                }
            });

            postsDelDia.forEach(p => {
                const item = document.createElement('div');
                item.className = `calendar-post-item bg-${p.plataforma.toLowerCase() || 'generic'}`;
                item.innerHTML = `<i class="fa-solid fa-clock"></i> <strong>${p.hora}</strong> ${p.titulo}`;
                item.addEventListener('click', (e) => {
                    e.stopPropagation(); // Evitar colisión de burbujeo con el click de la celda contenedora
                    app.editarContenido(p.id);
                });
                cell.appendChild(item);
            });

            grid.appendChild(cell);
        }
    }

    renderVistaLista(listaContenidos) {
        const tbody = document.getElementById('calendar-list-body');
        if(!tbody) return;
        tbody.innerHTML = '';

        if(listaContenidos.length === 0) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No existen contenidos planificados con los criterios dados.</td></tr>`;
            return;
        }

        listaContenidos.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${p.fecha}</strong> <span class="text-muted">${p.hora}</span></td>
                <td><strong>${p.titulo}</strong><br><small style="color:var(--text-muted);">${p.copy.substring(0,40)}...</small></td>
                <td><span class="platform-tag"><i class="fa-solid fa-circle-dot"></i> ${p.plataforma}</span></td>
                <td><span class="badge" style="background-color:rgba(37,99,235,0.1); color:var(--primary-color);">${p.tipo}</span></td>
                <td><span class="badge ${p.estado === 'Publicado' ? 'badge-active' : 'badge-paused'}">${p.estado}</span></td>
                <td><small>${p.responsable}</small></td>
                <td>
                    ${p.estado === 'Publicado' ? 
                        `<button class="btn btn-secondary" style="padding:4px 8px; font-size:11px;" onclick="app.cargarModalKpis('${p.id}')"><i class="fa-solid fa-chart-line"></i> Métricas</button>` : 
                        `<span class="text-muted" style="font-size:12px;">No publicado</span>`
                    }
                </td>
                <td>
                    <div class="action-buttons-cell">
                        <button class="btn-action-icon" onclick="app.editarContenido('${p.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-action-icon" onclick="app.duplicarContenido('${p.id}')"><i class="fa-solid fa-copy"></i></button>
                        <button class="btn-action-icon delete" onclick="app.eliminarContenido('${p.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    renderListaEspecifica(lista) {
        if(app.currentView !== 'lista') {
            document.getElementById('calendar-grid-view').style.display = 'none';
            document.getElementById('calendar-list-view').style.display = 'block';
        }
        this.renderVistaLista(lista);
    }
}

// ==========================================
// CAPA INTERMEDIA: GESTOR DE VENTANAS MODALES
// ==========================================
const modals = {
    abrirCampana: () => document.getElementById('modal-campana').classList.add('active'),
    cerrarCampana: () => {
        document.getElementById('modal-campana').classList.remove('active');
        document.getElementById('form-campana').reset();
        document.getElementById('campana-id').value = '';
        document.getElementById('modal-campana-title').textContent = "Registrar Nueva Campaña";
    },
    abrirContenido: () => document.getElementById('modal-contenido').classList.add('active'),
    abrirContenidoConFecha: (fecha) => {
        document.getElementById('post-fecha').value = fecha;
        modals.abrirContenido();
    },
    cerrarContenido: () => {
        document.getElementById('modal-contenido').classList.remove('active');
        document.getElementById('form-contenido').reset();
        document.getElementById('contenido-id').value = '';
        document.getElementById('modal-contenido-title').textContent = "Planificar Pieza de Contenido";
    },
    abrirKpis: () => document.getElementById('modal-kpis').classList.add('active'),
    cerrarKpis: () => {
        document.getElementById('modal-kpis').classList.remove('active');
        document.getElementById('form-kpis').reset();
        document.getElementById('kpi-contenido-id').value = '';
    }
};

// 3. ENTRADA DE EJECUCIÓN DEL SISTEMA
const app = new SocialPlannerApp();
const calendar = new CalendarEngine();

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
