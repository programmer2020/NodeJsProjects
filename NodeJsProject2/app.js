const express = require('express');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const app = express(); 
const mongoose = require('mongoose');
const moviesRouter = require('./Routes/movieRoutes')
const authRouter = require('./Routes/authRouter')
const customError = require('./Utils/CustomError');
const globalErrorHandler = require('./Controller/errorController');
const dotenv = require('dotenv');
dotenv.config({path:'.env'});
const hpp = require('http'); 
const sanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

let limitter = rateLimit({
    max : 3 , 
    windowMS : 60 * 60 * 1000 , 
    Message :'You Send So Many Requests'
}); 

app.use('/api' , limitter)
app.use(helmet()); 
// app.use(app); 

// const Movie = require('./Models/movieModel');
app.use(express.json({limit : '10kb'}));
app.use(sanitize());
app.use(xss());

//show error message in global 
// app.use((err, req, res, next) => {
//   if (err.type === 'entity.too.large') {
//     return res.status(413).json({
//       status: 'fail',
//       message: 'Request body too large! Max size is 10KB.'
//     });
//   }

//   next(err); // لو مش error من النوع ده، نكمل لباقي الـ error handlers
// });


app.use(express.static('./public'))
app.use('/api/v1/movies', moviesRouter)
app.use('/api/v1/users', authRouter)


app.use((req, res , next) => {
//   res.status(404).json({
//     status: 'fail',
//     message: `Cannot find ${req.originalUrl} on this server`
//   });

// const err = new Error(`Cannot find ${req.originalUrl} on this server`);
// err.status = 'fail';
// err.statusCode = '404';

const err = new customError(`Cannot find ${req.originalUrl} on this server` , 404);

next(err);
});


app.use(globalErrorHandler);



mongoose.connect(process.env.CONN_STR , {
    useNewUrlParser : true
}).then((conn)=>{
    // console.log(conn); 
    console.log("Connected...")
}).catch((error)=>{
    console.log("Error....")
}); 


module.exports = app;



//Read and manipulate values in command line 
// const readline = require('readline'); 
// const rl = readline.createInterface({
//     input : process.stdin , 
//     output : process.stdout
// });

// rl.question("Please enter your name : " , (name)=>{
//     console.log("You Entered" + name); 
//     rl.close(); 
// })
// rl.on('close' , ()=>{
//     console.log("Interface closed"); 
//     process.exit(0); 
// })

//Working with files 
// const fs = require('fs'); 
//ReadAnd Write file Sync 
// let textIn = fs.readFileSync('./files/input.txt' , "utf-8");
// console.log(textIn); 

// let content = `Data read from input.txt : ${textIn}.\nData created ${new Date()}`;
// fs.writeFileSync('./files/output.txt' , content); 
// console.log(content); 


//Read File Async 
// fs.readFile('./files/start.txt' ,'utf-8', (error1 , data1)=>{
//     console.log(data1); 
//     fs.readFile(`./files/${data1}.txt`, 'utf-8' , (error2 , data2)=>{
//         console.log(data2); 
//     })
// }); 
//     console.log('Reading File...'); 


// const testMovie = new Movie({
//     name : "Kid Movie3" , 
//     description : "this is kids movie" , 
//     duration : 150 , 
//     rating : 4.5
// });
// testMovie.save().then(doc=>{
//     console.log("====>", doc)
// }).catch(err=>{
//     console.log("====>" , err)
// }); 




// let myEmitter = new user(); 

// let myEmitter = new events.EventEmitter(); 
// myEmitter.emit('userCreated'); 
// myEmitter.on('userCreated' , (id , name)=>{
//     console.log(`a new user is created ${id}>>${name}`); 
// })

// myEmitter.on('userCreated' , (id , name)=>{
//     console.log(`a new user is created ${id}>>${name} in database`); 
// })

// myEmitter.emit('userCreated' , 101 , 'ahmed'); 

// server.on('request' , (req , res)=>{
//     fs.readFile('./Files/input.txt', (err , data)=>{
//         if(err){
//             res.end('SomeThing went wrong'); 
//             return;
//         }
//         res.end(data);
//     })
// })


// server.on('request' , (req , res)=>{
//    let rs = fs.createReadStream('./files/input.txt');
//    rs.on('data' , (chunk)=>{
//     res.write(chunk);

//     // res.end();
//    })
//    rs.on('end' , ()=>{
     
//    })
//    rs.on('error' , (error)=>{
//     res.end(error.message);
//    })
// })

// console.log(process.env)
// server.on('request' , (req , res)=>{
//        let rs = fs.createReadStream('./files/input.txt');
//        rs.pipe(res)

// })