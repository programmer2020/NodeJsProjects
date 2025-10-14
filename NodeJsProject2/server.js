//old

// const morgan = require('morgan');
// const app = require('./app'); 
// const http = require('http');

// const server = http.createServer((request  , response)=>{
//     // let {query , pathname} = url.parse(request.url , true); //true to parese the query string if it's set to false it will not parse 
//     // console.log( {query , pathname} , "url")
//     // let path = request.url;
//     // response.end("Response form the server"); 
//     //     console.log("A New Request Has Recieved");
//     // response.writeHead(200 , {
//     //     'content-type' : 'text/html',
//     //     'my-header' : 'Hello , world'
//     // })
// })

// const port = process.env.PORT || 3000
//  server.listen(port , '127.0.0.1' , ()=>{
//         console.log("Server Has Started on port : " + port);
// })

// if(process.env.NODE_ENV === 'development'){
//     app.use(morgan('dev'))
//     console.log("Development")
// }
//////////////////////////////////////////////////////////////
///New///
const dotenv = require('dotenv');
dotenv.config({path: './config.env'});
const mongoose = require('mongoose');
const app = require('./app');

//console.log(app.get('env'));
// console.log(process.env);

mongoose.connect(process.env.CONN_STR, {
    useNewUrlParser: true
}).then((conn) => {
    //console.log(conn);
    console.log('DB Connection Successful');
}).catch((error) => {
    console.log('Some error has occured');
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log('server has started...');
})