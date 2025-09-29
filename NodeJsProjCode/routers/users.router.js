const express = require('express');
const usersRouter = express.Router();


usersRouter.get('/:id' , (req , res)=>{
    res.send('Sending user with id :' + req.params.id);
})

usersRouter.get('/' , (req , res)=>{
    res.send('Sending all users');
})

const paramMiddleWare =  (req , res , next , value , name)=>{
    console.log('Id Route Parameter Value ' + value);
    next();
};

usersRouter.param('id' , paramMiddleWare);
// app.param('name' , paramMiddleWare);


module.exports = usersRouter; 