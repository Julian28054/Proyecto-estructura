const express = require('express');
const cors = require('cors');
const fs = require('fs');  // Módulo para manejar archivos
const path = require('path');  // Para manejar rutas de archivos (opcional, pero útil)
const app = express();
const PORT = 3000;

// Middlewares (antes de las rutas)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

// Ruta GET para probar
app.get('/data', (req, res) => {
    console.log('hicieron get');
    res.send('hicieron get');
});

// Ruta POST para recibir y guardar en TXT
app.post('/data', (req, res) => {
    const nuevoPaciente = req.body;  // { id_del_paciente, Nombre, Muestra_a_analizar }

    // Formato de la línea en el TXT (puedes personalizarlo)
    const linea = `ID: ${nuevoPaciente.id_del_paciente} | Nombre: ${nuevoPaciente.Nombre} | Muestra: ${nuevoPaciente.Muestra_a_analizar} | Fecha: ${new Date().toLocaleString('es-ES')}\n`;

    try {
        fs.appendFileSync('pacientes.txt', linea);  // Agrega la línea al final del archivo
        console.log('Datos recibidos en servidor:', nuevoPaciente);
        console.log('Guardado en pacientes.txt');
        res.send('hicieron post - Datos guardados en TXT');
    } catch (error) {
        console.error('Error al guardar en TXT:', error);
        res.status(500).send('Error al guardar datos');
    }
});

// Ruta GET /buscar/:id - Busca paciente por ID en el TXT
app.get('/buscar/:id', (req, res) => {
    const idBuscado = req.params.id.trim();  // ID de la URL, sin espacios
    console.log(`Buscando paciente con ID: ${idBuscado}`);  // Log corregido con backticks

    if (!idBuscado) {
        console.log('ID vacío en búsqueda');
        return res.status(400).json({ error: 'ID requerido' });
    }

    const archivo = 'pacientes.txt';
    if (!fs.existsSync(archivo)) {
        console.log('Archivo pacientes.txt no existe');
        return res.json({ error: 'No hay datos guardados aún' });
    }

    try {
        const contenido = fs.readFileSync(archivo, 'utf8');
        const lineas = contenido.split('\n').filter(linea => linea.trim() !== '');  // Separa en líneas no vacías

        console.log(`Total de líneas en el archivo: ${lineas.length}`);  // Log extra para depurar

        // Busca la línea que contenga "ID: ${idBuscado} |" (exacto)
        const lineaEncontrada = lineas.find(linea => linea.includes(`ID: ${idBuscado} |`));

        if (!lineaEncontrada) {
            console.log(`No se encontró paciente con ID: ${idBuscado}`);
            return res.json({ error: 'Paciente no encontrado' });
        }

        console.log(`Línea encontrada: ${lineaEncontrada}`);  // Log extra para ver la línea exacta

        // Parsea la línea: Extrae Nombre, Muestra y Fecha (más robusto)
        const partes = lineaEncontrada.split('|').map(parte => parte.trim());
        const paciente = {
            id: idBuscado,
            nombre: partes[1] ? partes[1].split(': ')[1].trim() : 'No disponible',
            muestra: partes[2] ? partes[2].split(': ')[1].trim() : 'No disponible',
            fecha: partes[3] ? partes[3].split(': ')[1].trim() : 'No disponible'
        };

        console.log('Paciente encontrado:', paciente);  // Log en CMD
        res.json(paciente);  // Envía como JSON al frontend
    } catch (error) {
        console.error('Error al buscar en TXT:', error);
        res.status(500).json({ error: 'Error al leer el archivo' });
    }
});

// Ruta raíz para confirmar
app.get('/', (req, res) => {
    res.send('Servidor funcionando! Envía datos con POST /data o busca con GET /buscar/:id');
});

app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);  // Log corregido con backticks
});