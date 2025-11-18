// app.js
// Lógica principal del dashboard ICFES


function showSection(id) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(sec => sec.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    const buttons = document.querySelectorAll('.menu button');
    buttons.forEach(btn => btn.classList.remove('active'));
    document.getElementById('btn-' + id).classList.add('active');
}
window.onload = () => showSection('inicio');

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const toggle = document.querySelector('.sidebar-toggle');

    sidebar.classList.toggle('collapsed');
    toggle.classList.toggle('active');
}

// app.js
// app.js
// ====== LÓGICA PRINCIPAL DEL DASHBOARD ICFES ======

function showSection(id) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(sec => sec.classList.add('hidden'));

    const target = document.getElementById(id);
    if (target) {
        target.classList.remove('hidden');
    }

    const buttons = document.querySelectorAll('.menu button');
    buttons.forEach(btn => btn.classList.remove('active'));

    const btnActive = document.getElementById('btn-' + id);
    if (btnActive) {
        btnActive.classList.add('active');
    }
}

// app.js
// ====== CARGA DE DATOS DESDE JSON + LÓGICA DEL DASHBOARD ======

// app.js
// ====== DASHBOARD ICFES DESDE JSON ======

// app.js
// ====== DASHBOARD ICFES DESDE JSON ======

let estudiantes = [];
let chartAreas = null;
let chartIngles = null;

// ---------- Navegación entre secciones ----------
function showSection(id) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(sec => sec.classList.add('hidden'));

    const target = document.getElementById(id);
    if (target) {
        target.classList.remove('hidden');
    }

    const buttons = document.querySelectorAll('.menu button');
    buttons.forEach(btn => btn.classList.remove('active'));

    const btnActive = document.getElementById('btn-' + id);
    if (btnActive) {
        btnActive.classList.add('active');
    }
}

// ---------- Cargar JSON y armar array estudiantes ----------
async function cargarDatosDesdeJSON() {
    try {
        const resp = await fetch('108758077913_2025_3.json');
        const raw = await resp.json();

        estudiantes = raw
            .filter(row =>
                row &&
                row.Column2 &&
                typeof row.Column2 === 'string' &&
                row.Column2.startsWith('AC') && // Número de registro real
                row.Column3 &&
                row["Column20"]
            )
            .map(row => ({
                registro: row.Column2,
                nombre: row.Column3,
                lecturaPuntaje: Number(row["Reporte de Resultados"]) || 0,
                lecturaNivel: row.Column5 || '',
                lecturaDecil: row.Column6 || '',
                matematicasPuntaje: Number(row.Column7) || 0,
                matematicasNivel: row.Column8 || '',
                matematicasDecil: row.Column9 || '',
                socialesPuntaje: Number(row.Column10) || 0,
                socialesNivel: row.Column11 || '',
                socialesDecil: row.Column12 || '',
                cienciasPuntaje: Number(row.Column13) || 0,
                cienciasNivel: row.Column14 || '',
                cienciasDecil: row.Column15 || '',
                inglesPuntaje: Number(row.Column16) || 0,
                inglesNivel: row.Column17 || '',
                inglesDecil: row.Column18 || '',
                puesto: Number(row.Column19) || 0,
                global: Number(row.Column20) || 0
            }));

        // Ordenar por puntaje global desc
        estudiantes.sort((a, b) => b.global - a.global);

        console.log('Estudiantes cargados:', estudiantes.length);

        renderTablaEstudiantes();
        renderTopPorArea();
        poblarSelectsComparador();
    } catch (err) {
        console.error('Error cargando JSON:', err);
    }
}

// ---------- Tabla de estudiantes ----------
function renderTablaEstudiantes() {
    const tbody = document.querySelector('#tabla-estudiantes tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    estudiantes.forEach(est => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${est.registro}</td>
            <td>${est.nombre}</td>
            <td>${est.lecturaPuntaje}</td>
            <td>${est.lecturaNivel}</td>
            <td>${est.matematicasPuntaje}</td>
            <td>${est.matematicasNivel}</td>
            <td>${est.socialesPuntaje}</td>
            <td>${est.socialesNivel}</td>
            <td>${est.cienciasPuntaje}</td>
            <td>${est.cienciasNivel}</td>
            <td>${est.inglesPuntaje}</td>
            <td>${est.inglesNivel}</td>
            <td>${est.puesto}</td>
            <td>${est.global}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ---------- Top por área ----------
function obtenerTopEnCampo(campoPuntaje) {
    if (!estudiantes.length) return null;
    let top = estudiantes[0];
    estudiantes.forEach(est => {
        if ((est[campoPuntaje] || 0) > (top[campoPuntaje] || 0)) {
            top = est;
        }
    });
    return top;
}

function calcularTopPorArea() {
    const areasConfig = [
        { nombre: 'Lectura Crítica', campo: 'lecturaPuntaje' },
        { nombre: 'Matemáticas', campo: 'matematicasPuntaje' },
        { nombre: 'Sociales y ciudadanas', campo: 'socialesPuntaje' },
        { nombre: 'Ciencias naturales', campo: 'cienciasPuntaje' },
        { nombre: 'Inglés', campo: 'inglesPuntaje' }
    ];

    const resultados = [];

    areasConfig.forEach(area => {
        const topEst = obtenerTopEnCampo(area.campo);
        if (topEst) {
            resultados.push({
                area: area.nombre,
                nombre: topEst.nombre,
                registro: topEst.registro,
                puntaje: topEst[area.campo]
            });
        }
    });

    return resultados;
}

function renderTopPorArea() {
    const tbody = document.querySelector('#tabla-top-areas tbody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const tops = calcularTopPorArea();

    tops.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.area}</td>
            <td>${row.nombre}</td>
            <td>${row.registro}</td>
            <td>${row.puntaje}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ---------- Comparador de estudiantes ----------

function poblarSelectsComparador() {
    const sel1 = document.getElementById('select-estudiante-1');
    const sel2 = document.getElementById('select-estudiante-2');
    if (!sel1 || !sel2) return;

    sel1.innerHTML = '<option value="">Seleccione...</option>';
    sel2.innerHTML = '<option value="">Seleccione...</option>';

    estudiantes.forEach((est, index) => {
        const opt1 = document.createElement('option');
        opt1.value = index;
        opt1.textContent = est.nombre;
        sel1.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = index;
        opt2.textContent = est.nombre;
        sel2.appendChild(opt2);
    });
}

function obtenerEstudiantePorIndice(indiceStr) {
    const idx = Number(indiceStr);
    if (isNaN(idx) || idx < 0 || idx >= estudiantes.length) return null;
    return estudiantes[idx];
}

function mostrarComparacion(est1, est2) {
    const c = id => document.getElementById(id);

    c('cmp-nombre-1').textContent   = est1 ? est1.nombre : '';
    c('cmp-nombre-2').textContent   = est2 ? est2.nombre : '';

    c('cmp-global-1').textContent   = est1 ? est1.global : '';
    c('cmp-global-2').textContent   = est2 ? est2.global : '';

    c('cmp-lectura-1').textContent  = est1 ? est1.lecturaPuntaje : '';
    c('cmp-lectura-2').textContent  = est2 ? est2.lecturaPuntaje : '';

    c('cmp-mate-1').textContent     = est1 ? est1.matematicasPuntaje : '';
    c('cmp-mate-2').textContent     = est2 ? est2.matematicasPuntaje : '';

    c('cmp-sociales-1').textContent = est1 ? est1.socialesPuntaje : '';
    c('cmp-sociales-2').textContent = est2 ? est2.socialesPuntaje : '';

    c('cmp-ciencias-1').textContent = est1 ? est1.cienciasPuntaje : '';
    c('cmp-ciencias-2').textContent = est2 ? est2.cienciasPuntaje : '';

    c('cmp-ingles-1').textContent   = est1 ? est1.inglesPuntaje : '';
    c('cmp-ingles-2').textContent   = est2 ? est2.inglesPuntaje : '';
}

function compararEstudiantes() {
    const sel1 = document.getElementById('select-estudiante-1');
    const sel2 = document.getElementById('select-estudiante-2');
    if (!sel1 || !sel2) return;

    const est1 = obtenerEstudiantePorIndice(sel1.value);
    const est2 = obtenerEstudiantePorIndice(sel2.value);

    mostrarComparacion(est1, est2);
}

// ---------- Gráfica: promedio por área (usa tabla-areas) ----------
function obtenerPromediosDesdeTablaAreas() {
    const tabla = document.getElementById('tabla-areas');
    if (!tabla) return { labels: [], data: [] };

    const filas = tabla.querySelectorAll('tbody tr');
    const labels = [];
    const data = [];

    filas.forEach(fila => {
        const celdas = fila.querySelectorAll('td');
        if (celdas.length >= 2) {
            const area = celdas[0].textContent.trim();
            const promedio = parseFloat(celdas[1].textContent.replace(',', '.'));
            if (!isNaN(promedio)) {
                labels.push(area);
                data.push(promedio);
            }
        }
    });

    return { labels, data };
}

function dibujarGraficaPromediosAreas() {
    const canvas = document.getElementById('chart-areas');
    if (!canvas) {
        console.warn('No se encontró canvas chart-areas');
        return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.warn('No se pudo obtener context 2D de chart-areas');
        return;
    }

    if (chartAreas) {
        chartAreas.destroy();
    }

    const { labels, data } = obtenerPromediosDesdeTablaAreas();

    if (!labels.length) {
        console.warn('Sin datos para gráfica de áreas');
        return;
    }

    chartAreas = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Promedio por área',
                data: data,
                backgroundColor: [
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 159, 64, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(153, 102, 255, 0.6)'
                ],
                borderColor: [
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 159, 64, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' },
                title: {
                    display: true,
                    text: 'Promedio ICFES por área'
                }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// ---------- Gráfica: niveles de inglés desde datos ----------
function contarNivelesInglesDesdeDatos() {
    const conteos = {};

    estudiantes.forEach(est => {
        const nivelRaw = est.inglesNivel;
        if (!nivelRaw) return;
        const nivel = nivelRaw.toString().trim();
        if (!nivel) return;
        conteos[nivel] = (conteos[nivel] || 0) + 1;
    });

    console.log('Conteos niveles inglés (datos):', conteos);
    return conteos;
}

function dibujarGraficaDistribucionNivelesIngles() {
    const canvas = document.getElementById('chart-ingles');
    if (!canvas) {
        console.warn('No se encontró canvas chart-ingles');
        return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.warn('No se pudo obtener context 2D de chart-ingles');
        return;
    }

    if (chartIngles) {
        chartIngles.destroy();
    }

    const conteos = contarNivelesInglesDesdeDatos();
    const labels = Object.keys(conteos);
    const data = labels.map(nivel => conteos[nivel]);

    if (!labels.length) {
        console.warn('Sin datos para gráfica de inglés');
        return;
    }

    chartIngles = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Niveles de inglés',
                data: data,
                backgroundColor: [
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(153, 102, 255, 0.7)'
                ],
                borderColor: [
                    'rgba(75, 192, 192, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(255, 99, 132, 1)',
                    'rgba(153, 102, 255, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'right' },
                title: {
                    display: true,
                    text: 'Distribución de niveles de inglés'
                }
            }
        }
    });
}

// ---------- Inicialización ----------
document.addEventListener('DOMContentLoaded', () => {
    showSection('inicio');

    cargarDatosDesdeJSON();

    const btnGrafAreas = document.getElementById('btn-grafica-areas');
    if (btnGrafAreas) {
        btnGrafAreas.addEventListener('click', dibujarGraficaPromediosAreas);
    }

    const btnGrafIngles = document.getElementById('btn-grafica-ingles');
    if (btnGrafIngles) {
        btnGrafIngles.addEventListener('click', dibujarGraficaDistribucionNivelesIngles);
    }

    const btnComparar = document.getElementById('btn-comparar-estudiantes');
    if (btnComparar) {
        btnComparar.addEventListener('click', compararEstudiantes);
    }

    // NUEVO: mostrar/ocultar sidebar en móviles
    const btnToggle = document.getElementById('btn-toggle-sidebar');
    const sidebar = document.querySelector('.sidebar');

    if (btnToggle && sidebar) {
        btnToggle.addEventListener('click', () => {
            sidebar.classList.toggle('hidden-sidebar');
        });
    }
});

