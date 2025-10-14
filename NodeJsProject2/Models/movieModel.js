const mongoose = require('mongoose');
const fs = require('fs'); 
const path = require('path');
const logPath = path.join(__dirname, '..', 'Log', 'log.txt');

const movieSchema = new mongoose.Schema({
    name : {
        type : String , 
        unique : true , 
        required : [true , 'name is required'] , 
        trim: true,

     }, 
    description: {
        type: String,
        required: [true, 'Description is required field!'],
        trim: true
    },
    duration : {
        type : Number , 
        required : [true , 'name is required']
     }, 
    rating : {
        type:Number,
        validate : {
            validator : function(value){
            return value >=1 && value <=10;
        } , 
        required: [true, 'Description is required field!'],

        message : "Rating should be a bove 1 and below 10"
          
        }
    }  ,


    totalRating: {
        type: Number
    },
    releaseYear: {
        type: Number,
        required: [true, 'Release year is required field!']
    },
    releaseDate:{
        type: Date
    },
    createdAt: {
        type: Date,
        default: Date.now(),
        select: false
    },
    genres: {
        type: [String],
        required: [true, 'Genres is required field!'],
        // enum:{
        //    values :  ["Action" , "Family"], //only this value should be inserted   
        //     message  : "only this values can be selected"
        // }
        // enum: {
        //      values: ["Action", "Adventure", "Sci-Fi", "Thriller", "Crime", "Drama", "Comedy", "Romance", "Biography"],
        //      message: "This genre does not exist"
        // }
    },
    directors: {
        type: [String],
        required: [true, 'Directors is required field!']
    },
    coverImage:{
        type: String,
        require: [true, 'Cover image is required field!']
    },
    actors: {
        type: [String],
        require: [true, 'actors is required field!']
    },
    price: {
        type: Number,
        require: [true, 'Price is required field!']
    }, 
    createdBy : String

} , {
    toJSON : {virtuals : true} , 
    toObject : {virtuals : true}
})

movieSchema.virtual('duarationInHours').get(function(){
    return this.duration /60;
});
//#########Documennt Middleware###################################
//execute becfore the document is save or create 
//it's going to execute in case of save methode or create method 
//it's not goind to exec in case of insertMany and findByIdAndUpdate 
// movieSchema.pre('save' , function(next){
//     this.createdBy = 'ahmed';
//     // console.log(this); 
//     next();
// }); 

// movieSchema.post('save' , function(doc , next){
//     const content = `A new Moview with name ${doc.name} has been cretaed by ${doc.createdBy}\n`;
//     fs.writeFile(logPath, content, {flag: 'a'}, (err) => {
//         console.log(err);
//     });

//     next();
// }); 
//#########Documennt Middleware###################################

//#########Query Middleware###################################
// movieSchema.pre(/^find/ , function(next){           //this is regular expression to apply this function to all start by >>find<< function
//     this.find({
//         releaseDate : {$lte: Date.now()}
//     })
//     this.startTime = Date.now();
//     next();
// })


// movieSchema.post(/^find/ , function(docs , next){           //this is regular expression to apply this function to all start by >>find<< function
//     this.find({
//         releaseDate : {$lte: Date.now()}
//     })
//     this.endTime = Date.now();

//     const content = `Query took ${this.endTime - this.startTime} milleseconds\n`;
//      fs.writeFile(logPath, content, {flag: 'a'}, (err) => {
//         console.log(err);
//     });


//     next();
// })

//###########################Query Middleware###################################

// movieSchema.pre('aggregate' , function(next){
//     console.log(this.pipeline().unshift({$match:{releaseDate:{$lte:new Date()}}}));
//     next();
// });  

const Movie = mongoose.model('Movie' , movieSchema); 

module.exports = Movie;