import express from 'express';
import { db } from './db.js';
import { validationResult , param , body } from 'express-validator';

const router = express.Router();

// Validación de ID
const validarID = param('id').isInt({min: 1}).withMessage("El ID debe ser un numero entero");

// Middleware para verificar validaciones
const verificarValidaciones = (req, res, next) => {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({success: false , errors: errores.array()});
  }
  next();
};

// Validación de alumno
const validarAlumnos = [
  body('nombre')
    .isString().withMessage("El nombre debe ser un string")
    .notEmpty().withMessage("El nombre no puede estar vacío"),
  body('materia_id')
    .isInt({min: 1}).withMessage("La materia_id debe ser un número entero válido"),
  body('nota1').isFloat({min: 0, max: 10}).withMessage("La nota1 debe ser un número entre 0 y 10"),
  body('nota2').isFloat({min: 0, max: 10}).withMessage("La nota2 debe ser un número entre 0 y 10"),
  body('nota3').isFloat({min: 0, max: 10}).withMessage("La nota3 debe ser un número entre 0 y 10"),
  verificarValidaciones
];

// Obtener todos los alumnos
router.get('/', async (req, res) => {
  const [rows] = await db.execute(`
    SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3
    FROM tp2.alumnos a
    JOIN materias m ON a.materia_id = m.id
  `);
  res.json({success: true, data: rows});
});

// Obtener un alumno por ID
router.get('/:id', validarID, verificarValidaciones, async (req, res) => {
  const { id } = req.params;

  const [rows] = await db.execute(`
    SELECT a.id, a.nombre, m.nombre AS materia, a.nota1, a.nota2, a.nota3
    FROM alumnos a
    JOIN materias m ON a.materia_id = m.id
    WHERE a.id = ?
  `, [id]);

  if (rows.length === 0) {
    return res.status(404).json({success: false, message: 'Alumno no encontrado'});
  }
  res.json({success: true, data: rows[0]});
});

// Crear un nuevo alumno
router.post('/', validarAlumnos, async (req, res) => {
  const { nombre, materia_id, nota1, nota2, nota3 } = req.body;

  // Verificar si ya existe un alumno con el mismo nombre y materia
  const [siExiste] = await db.execute(
    'SELECT * FROM alumnos WHERE nombre = ? AND materia_id = ?',
    [nombre, materia_id]
  );
  if (siExiste.length > 0) {
    return res.status(400).json({success: false, message: 'Ya existe un alumno con el mismo nombre y materia'});
  }

  const [result] = await db.execute(
    'INSERT INTO alumnos (nombre, materia_id, nota1, nota2, nota3) VALUES (?, ?, ?, ?, ?)',
    [nombre, materia_id, nota1, nota2, nota3]
  );

  res.status(201).json({
    success: true,
    data: { id: result.insertId, nombre, materia_id, nota1, nota2, nota3 }
  });
});

// Actualizar un alumno por ID
router.put('/:id', validarID, validarAlumnos, async (req, res) => {
  const { id } = req.params;
  const { nombre, materia_id, nota1, nota2, nota3 } = req.body;

  // Verificar si el alumno existe
  const [alumnoExistente] = await db.execute(
    'SELECT * FROM alumnos WHERE id = ?',
    [id]
  );
  if (alumnoExistente.length === 0) {
    return res.status(404).json({success: false, message: 'Alumno no encontrado'});
  }

  // Verificar si ya existe otro alumno con el mismo nombre y materia
  const [siExiste] = await db.execute(
    'SELECT * FROM alumnos WHERE nombre = ? AND materia_id = ? AND id != ?',
    [nombre, materia_id, id]
  );
  if (siExiste.length > 0) {
    return res.status(400).json({success: false, message: 'Ya existe otro alumno con el mismo nombre y materia'});
  }

  await db.execute(
    'UPDATE alumnos SET nombre = ?, materia_id = ?, nota1 = ?, nota2 = ?, nota3 = ? WHERE id = ?',
    [nombre, materia_id, nota1, nota2, nota3, id]
  );

  res.json({
    success: true,
    data: { id, nombre, materia_id, nota1, nota2, nota3 }
  });
});

// Eliminar un alumno por ID
router.delete('/:id', validarID, verificarValidaciones, async (req, res) => {
  const { id } = req.params;

  const [alumnoExistente] = await db.execute(
    'SELECT * FROM alumnos WHERE id = ?',
    [id]
  );
  if (alumnoExistente.length === 0) {
    return res.status(404).json({success: false, message: 'Alumno no encontrado'});
  }

  await db.execute('DELETE FROM alumnos WHERE id = ?', [id]);
  res.json({success: true, message: 'Alumno eliminado'});
});

export default router;