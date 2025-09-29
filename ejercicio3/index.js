import express from 'express'; 
import { conectarDB } from './db.js';
import alumnosRouter from './index.js';

// conexion de base de datos
conectarDB();

// Crear una instancia de la aplicación Express

const app = express();
const port = 3000;  


// Para interpretar body en formato JSON
app.use(express.json());

// Rutas
app.use('/alumnos', alumnosRouter);

// Iniciar el servidor

app.listen(port, () => {
  console.log(`Servidor funcionando en http://localhost:${port}`);
});