const express = require('express');
const router = express.Router();
const directorController = require('../controllers/director.controller');

router.get('/', directorController.getAllDirectors);
router.get('/:id', directorController.getDirectorById);


module.exports = router;
