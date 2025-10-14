const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const Movie = require('../Models/movieModel');

dotenv.config({ path: './.env' })
//Connect to mongodb 
mongoose.connect(process.env.CONN_STR, {
    useNewUrlParser: true
}).then((conn) => {
    console.log('DB Connection Successfull');
}).catch((error) => {
    console.log(error);
})


//Read Moview.json file 
const movies = JSON.parse(fs.readFileSync('./data/movies.json', 'utf-8'));

//Delete exisiting Movies 
const deleteMovies = async () => {
    try {
        await Movie.deleteMany();
        console.log("Deleted Successfully!");
    } catch (err) {
        console.log(err.message);
    }
    process.exit();
}

const importMovies = async()=>{
    try{
        await Movie.create(movies);
        console.log("Created Successfully!");
    }catch(err){
        console.log(err.message);
    }
    process.exit();
}

// deleteMovies(); 
// importMovies();

console.log(process.argv);

if(process.argv[2]=== '--import'){
    importMovies();
}
if(process.argv[2]=== '--delete'){
    deleteMovies();
}