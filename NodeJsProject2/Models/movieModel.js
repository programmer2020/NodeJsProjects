const mongoose = require('mongoose');
const movieSchema = new mongoose.Schema({
    name : {
        type : String , 
        unique : true , 
        required : [true , 'name is required']
     }, 
    description : String ,
     duration : {
        type : Number , 
        required : [true , 'name is required']
     }, 
    rating : {type:Number , default : 0.1}  
})
const Movie = mongoose.model('Movie' , movieSchema); 

module.exports = Movie;