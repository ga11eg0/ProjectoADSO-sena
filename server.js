const express = require('express');
require('dotenv').config();
const cors = require('cors'); // <-- 1. Importa CORS
const path = require('path');
const session = require('express-session');

//imporatmos las rutas 
const personRoutes = require('./routes/persona_rutas');
const authRoutes = require('./routes/auth');
const recoleccionRoutes= require('./routes/recoleccion'); 
const paymentRoutes= require('./routes/payment'); 
const ReportRoutes= require('./routes/report')

const app = express(); 
// This allows all cross-origin requests
app.use(cors({
    origin: true,
    credentials: true 
})); 

// Middleware para que Express entienda el cuerpo en formato JSON (req.body)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// CONFIGURACIÓN DE LA MEMORIA (SESIONES)
app.use(session({
    secret: process.env.SECRETKEY,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // false porque estamos en localhost sin HTTPS
}));

// la ruta por defecto para el login 
app.use(express.static(path.join(__dirname, 'views','public')));

// Middleware para verificar la sesión
function verificarSesion(req, res, next) {

    if (!req.session.autenticado) {
        return res.redirect("/");
    }

    next();
};

//verifica session para las apis
function isAuthorized(req,res,next){

    if(!req.session.autenticado){
        return res.status(401).json({
            success: false,
            msg: "No autorizado"
        });

    }
    next();
}


// Middleware para evitar que se guarde la página en caché
const noCache = (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
};
app.use(
    "/private",noCache,
    verificarSesion,
    express.static("views/private")
);
// gestion del login 
app.get('/board',noCache, (req, res) => {
    
    if (req.session.autenticado) {
        res.sendFile(path.join(__dirname, 'views', 'private', 'board.html'));
    } else {
        res.redirect('/'); // Intento de intrusión: Al login de inmediato
    }
});

//verify if server is reachable by the front end
app.get('/isactive',(req,res) => {

    res.status(200).json({success:true,msg:"frontend is able to connect with backend server "})
})

// Montamos las rutas del módulo de personas
app.use('/api/personas',isAuthorized, personRoutes);
// ruta de autenticacion 
app.use('/api/',authRoutes); 
//Montamos ruta de recoleccion 
app.use('/api/cafe',isAuthorized,recoleccionRoutes); 
//rutas para planillas de pago 
app.use('/api/pay',isAuthorized, paymentRoutes); 
// ruta generar informe
app.use('/api/report',isAuthorized,ReportRoutes); 

// Usamos el puerto definido en el .env, o el 3000 por defecto
const PORT = process.env.PORT 
app.get('/', (req, res) => {
    res.send('¡Servidor corriendo y conectado a la base de datos!');
});
app.listen(PORT, () => {
    console.log(`🚀 Servidor asíncrono escuchando en http://localhost:${PORT}`);
});
