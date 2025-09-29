const express = require('express');
const morgan = require('morgan'); 
const productRouter = require('./routers/products.routers');
const usersRouter = require('./routers/users.router')
const app = express(); 

const logger = (req , res , next)=>{
    console.log(`${req.method} : ${req.url}`); 
    next(); 
}

app.use(express.json()); 
app.use(express.static('./public')); 
app.use(morgan()); 
app.use(logger);     //this to reun for all type of requests 
// app.use("/api/v1/electricmachines" , logger);   //this to reun to specific routes only 

app.use((req , res , next)=>{
    req.requestedAt = new Date().toISOString();
    next();
})




// First Way To Define Route (Baic Way)

// app.get('/api/v1/products' ,productsController.GetAll); 
// app.post('/api/v1/products' ,productsController.Create);
// app.get('/api/v1/products/:id' , productsController.getById);
// app.patch('/api/v1/products/:id' , productsController.Update);
// app.delete('/api/v1/products/:id' , productsController.Delete);


//Second Way To Define Route app.route (route chain)
// app.route('/api/v1/products')
// .get(productsController.GetAll)
// .post(productsController.Create);

// app.route('/api/v1/products/:id')
// .get(productsController.getById)
// .put(productsController.Update)
// .delete(productsController.Delete);




//third Way To Define Route (Mounting Routes)
//in products.router.js file 
app.use('/api/v1/products' , productRouter); 
app.use('/api/v1/users' , usersRouter); 


app.get('/api/v1/users/:id/:name' , (req , res)=>{
    res.send('Sending user with id :' + req.params.id);
})



app.get('/api/v1/products/:id' , (req , res)=>{
    console.log(req.params); 
    res.send('API Called !'); 
})

app.get('/api/v1/products/:id{/:name}' , (req , res)=>{
    console.log(req.params); 
    res.send('API Called !'); 
})



module.exports = app; 
