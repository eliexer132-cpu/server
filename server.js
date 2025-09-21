// server.js - Servidor Proxy para Gemini TV
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
const port = 3000;

// Middleware para permitir solicitudes de diferentes orígenes (CORS)
app.use(cors());

// Middleware para parsear JSON
app.use(express.json());

// Ruta para el inicio de sesión
app.get('/api/login', async (req, res) => {
    const { dns, username, password } = req.query;
    if (!dns || !username || !password) {
        return res.status(400).json({ error: 'Faltan parámetros de login.' });
    }

    // URL de autenticación del servicio IPTV
    const loginUrl = `http://${dns}/enigma2.php?user=${username}&password=${password}`;

    try {
        const response = await axios.get(loginUrl);
        res.json(response.data);
    } catch (error) {
        console.error('Error en el proxy de login:', error.message);
        res.status(500).json({ error: 'Error al conectar con el servidor IPTV.' });
    }
});

// Ruta para obtener los datos (canales, series, películas)
app.get('/api/data', async (req, res) => {
    const { dns, username, password, type } = req.query;
    if (!dns || !username || !password || !type) {
        return res.status(400).json({ error: 'Faltan parámetros de datos.' });
    }

    let dataUrl;
    switch (type) {
        case 'tv':
            dataUrl = `http://${dns}/enigma2.php?user=${username}&password=${password}&type=live`;
            break;
        case 'movies':
            dataUrl = `http://${dns}/enigma2.php?user=${username}&password=${password}&type=vod`;
            break;
        case 'series':
            dataUrl = `http://${dns}/enigma2.php?user=${username}&password=${password}&type=series`;
            break;
        default:
            return res.status(400).json({ error: 'Tipo de contenido no válido.' });
    }
    
    try {
        const response = await axios.get(dataUrl);
        // Aquí se procesaría la respuesta, si fuese necesario, para organizar
        // el contenido en categorías antes de enviarlo
        res.json({ [type]: response.data });
    } catch (error) {
        console.error('Error en el proxy de datos:', error.message);
        res.status(500).json({ error: 'Error al cargar los datos del servidor IPTV.' });
    }
});

app.listen(port, () => {
    console.log(`Servidor proxy corriendo en http://localhost:${port}`);
});
