// const { param } = require('../Routes/movieRoutes');
const customError = require('../Utils/CustomError');
const Movie = require('./../Models/movieModel');
const ApiFeatures = require('./../Utils/ApiFeatures');
const asyncErrorHandler = require('./../Utils/asyncErrorHandler.js');

exports.getHighestRated = (req, res, next) => {
    req.query.limit = '5';
    req.query.sort = '-ratings';

    next();
}

exports.getAllMovies = async (req, res) => {
    // console.log(req.query)       //to get the query string values 

    // const movie = await Movie.find(); 
    // const movie = await Movie.find(req.query);//to filter by query string 
     
    try{

        // //console.log(req.query);
        // let queryStr = JSON.stringify(req.query);
        // queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
        // const queryObj = JSON.parse(queryStr);
        // //console.log(queryObj);

        // //const movies = await Movie.find(queryObj);
        // //find({duration: {$gte: 90}, ratings: {$gte: 5}, price: {$lte: 100}})

        // const movies = await Movie.find()
        //     .where('duration')
        //     .gte(req.query.duration)
        //     .where('ratings')
        //     .gte(req.query.ratings)
        //     .where('price')
        //     .lte(req.query.price);

        //Limiting the fields 
        // if(req.query.fields){
        //     const fields = req.query.fields.split(',').join(' ');
        //     console.log(fields);
        //     query = query.select(fields);
        // }else{
        //     query = query.select(-'__v')    //here the (-) it's mean execlude from the results 
        // }
        
        // //Pagination 
        // const page  = req.query * 1 || 1; 
        // const limit = req.query.limit *1 || 1; 
        // const skip  = (page -1) * limit; 
        // query  = query.skip(skip).limit(limit); 

        // if(req.query.page)
        // {
        //     const movieCount = await Movie.countDocuments();
        //     if(skip >= movieCount){
        //         throw new Error ("This page is not found !"); 
        //     }
        // }



        const features = new ApiFeatures(Movie.find(), req.query)
                                .filter()
                                .sort()
                                .limitFields()
                                .paginate();
        let movies = await features.query;
        //Mongoose 6.0 or less
        /**************Mongoose 6.0 or less************** 
        const excludeFields = ['sort', 'page', 'limit', 'fields'];
        const queryObj = {...req.query};
        excludeFields.forEach((el) => {
            delete queryObj[el]
        })
        const movies = await Movie.find(queryObj);
        **************************************************/

        res.status(200).json({
            status: 'success',
            length: movies.length,
            data: {
                movies
            }
        });
    }catch(err){
        res.status(404).json({
            status: 'fail',
            message: err.message
        })
    }
    
}

exports.getMovie = asyncErrorHandler(async (req, res , next) => {
    // try{
        //const movie = await Movie.findOne({_id: req.params.id});
        const movie = await Movie.findById(req.params.id);

        if(!movie){
            const error = new customError('Movie with this id is not found!' , 404);
            return next(error); 
        }

        res.status(200).json({
            status: 'success',
            data: {
                movie
            }
        });
    // }catch(err){
    //     res.status(404).json({
    //         status: 'fail',
    //         message: err.message
    //     })
    // }
})


exports.createMovie = asyncErrorHandler(async (req, res , next) => {
    // try{
        const movie = await Movie.create(req.body);

        res.status(201).json({
            status: 'success',
            data: {
                movie
            }
        })
    // }catch(err){
        // res.status(400).json({
        //     status: 'fail',
        //     message: err.message
        // })

    //     const error = new customError(err.message , 404); 
    //     next(error);
    // }
});

exports.updateMovie = async (req, res) => {
    try{
        const updatedMovie = await Movie.findByIdAndUpdate(req.params.id, req.body, {new: true, runValidators: true});//new : true to return the updated object , and runValidators : true to apply the Model validation on it 

        res.status(200).json({
            status: "success",
            data: {
                movie: updatedMovie
            }
        });
    }catch(err){
        res.status(404).json({
            status:"fail",
            message: err.message
        });
    }
}

exports.deleteMovie = asyncErrorHandler(async (req, res) => {
    //try{
        await Movie.findByIdAndDelete(req.params.id);

        res.status(204).json({
            status: 'success',
            data: null
        });
    // }catch(err){
    //     res.status(404).json({
    //         status:"fail",
    //         message: err.message
    //     });
    // }
});

exports.getMovieStats = asyncErrorHandler(async (req, res) => {
    // try{
        const stats = await Movie.aggregate([
            { $match: {ratings: {$gte: 4.5}}},
            { $group: {
                _id: '$releaseYear',
                avgRating: { $avg: '$ratings'},
                avgPrice: { $avg: '$price' },
                minPrice: { $min: '$price' },
                maxPrice: { $max: '$price' },
                priceTotal: { $sum: '$price'},
                movieCount: { $sum: 1}
            }},
            { $sort: { minPrice: 1}}
            //{ $match: {maxPrice: {$gte: 60}}}
        ]);

        res.status(200).json({
            status: 'success',
            count: stats.length,
            data: {
                stats
            }
        });
    // }catch(err) {
    //     res.status(404).json({
    //         status:"fail",
    //         message: err.message
    //     });
    // }
})

exports.getMovieByGenre = asyncErrorHandler(async (req, res , next) => {
    // try{
        const genre = req.params.genre;
        const movies = await Movie.aggregate([
            {$unwind: '$genres'},
            {$group: {
                _id: '$genres',
                movieCount: { $sum: 1},
                movies: {$push: '$name'}, 
            }},
            {$addFields: {genre: "$_id"}},
            {$project: {_id: 0}},
            {$sort: {movieCount: -1}},
            //{$limit: 6}
            //{$match: {genre: genre}}
        ]);

        res.status(200).json({
            status: 'success',
            count: movies.length,
            data: {
                movies
            }
        });
    // }catch(err) {
    //     res.status(404).json({
    //         status:"fail",
    //         message: err.message
    //     });
    // }
})



