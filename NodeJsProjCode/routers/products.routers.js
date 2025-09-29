const express = require('express'); 
const productsController = require('./../controller/productsController'); 

const productRouter = express.Router(); 


productRouter.param('id' , productsController.checkIfProoductIsExisit); 


productRouter.route('/')
    .get(productsController.GetAll)
    .post(productsController.validatePostBody, productsController.Create);

productRouter.route('/:id')
    .get(productsController.getById)
    .put(productsController.Update)
    .delete(productsController.Delete);


module.exports = productRouter; 


