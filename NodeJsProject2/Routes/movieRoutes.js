const express = require('express');
const moviesController = require('../Controller/movieController');
const router = express.Router();
const auhController = require('./../Controller/authController');

//router.param('id', moviesController.checkId)

router.route('/highest-rated').get(moviesController.getHighestRated, moviesController.getAllMovies)//?????????

router.route('/movie-stats').get(moviesController.getMovieStats);

router.route('/movies-by-genre/:genre').get(moviesController.getMovieByGenre);

router.route('/')
    .get(auhController.protect ,  moviesController.getAllMovies)
    .post(moviesController.createMovie)


router.route('/:id')
    .get(auhController.protect , moviesController.getMovie)
    .patch(auhController.protect , moviesController.updateMovie)
    .delete(auhController.protect , auhController.restrict('admin' , 'test1') , moviesController.deleteMovie)

module.exports = router;