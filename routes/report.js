const express = require('express'); 
const router = express.Router(); 
const Controler = require('../controllers/controler'); 
const controladorReport = new Controler();

router.get("/",controladorReport.genReport); 

module.exports = router; 