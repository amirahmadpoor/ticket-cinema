// src/routes/actor.routes.js
const express = require('express');
const router = express.Router();
const actorController = require('../controllers/actor.controller');

router.get('/', actorController.getAllActors);

module.exports = router;
