// src/routes/writer.routes.js
const express = require('express');
const router = express.Router();
const writerController = require('../controllers/writer.controller');

router.get('/', writerController.getAllWriters);
router.get('/:id', writerController.getWriterById);


module.exports = router;
