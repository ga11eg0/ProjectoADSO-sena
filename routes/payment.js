const express = require('express'); 
const router = express.Router(); 
const Controler = require('../controllers/controler'); 
const controladorPay = new Controler();

//this generates the preview for the payment sheet
router.get("/",controladorPay.genPaymentPreview)
// this generates the files fot the payment sheet 
router.post("/",controladorPay.genPayment); 

module.exports = router;  