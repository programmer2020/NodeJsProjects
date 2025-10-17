const express = require('express');
const authController = require('./../Controller/authController');
const router = express.Router();

router.route('/signup').post(authController.signup);
router.route('/login').post(authController.login);
router.route('/forgot-password').post(authController.forgetPassword);
router.route('/resetpassword/:token').patch(authController.resetPassword);


module.exports = router;
