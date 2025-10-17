const User = require('./../Models/userModel');
const asyncErrorHandler = require('./../Utils/asyncErrorHandler');
const jwt = require('jsonwebtoken'); 
const CustomError = require('./../Utils/CustomError');
const { promisify } = require('util');
const  sendEmail = require('./../Utils/email');
const crypto = require('crypto'); 
const signToken = id =>{
    return jwt.sign({id} , process.env.SECRET_STR , {
        expiresIn : process.env.LOGIN_EXPIRES 
    })
}


exports.signup = asyncErrorHandler(async (req , res , next)=>{
    const newUser = await User.create(req.body);

    const token = signToken(newUser._id);
    res.status(201).json({
        status : 'success' , 
        token,
        data : {
            user : newUser
        }
    });
}); 


exports.login = asyncErrorHandler(async (req , res , next)=>{
    const email = req.body.email;
    const password = req.body.password;

    if(!email || !password){
        const error = new CustomError('please provide valid email id or password'); 
        return next(error);
    }

    //const {email , password} = req.body;

    const user = await User.findOne({email}).select('+password'); 
    // const isMatch  = await user.comparePasswordInDb(password , user.password); 

    if(!user || !(await user.comparePasswordInDb(password , user.password))){
        const error = new CustomError('Incorrect email or password' , 400); 
        return next(error);
    }

    const token = signToken(user._id); 

    res.status(201).json({
        status : 'success' , 
        token , 
        user 
    });
}); 


exports.protect = asyncErrorHandler(async(req , res , next)=>{
    //Read the token and check if exisit 
    const testToken = req.headers.authorization; 
    let token;
   if (testToken && testToken.toLowerCase().startsWith('bearer')) {
  token = testToken.split(' ')[1];
}
if(!token){
    return next(new CustomError('You are not authorized in!', 401));
}
//validate the token 
const decoded = await promisify(jwt.verify)(token, process.env.SECRET_STR);

const user = await User.findById(decoded.id);
if (!user) {
  const error = new CustomError('The user belonging to this token no longer exists.', 401);
  return next(error);
}

 const isPasswordIsChanged = await user.isPasswordIsChanged(decoded.iat);

 console.log("==>" , decoded.iat);

if (isPasswordIsChanged) {
    const error = new CustomError('The password has been changed recently. Please login again', 401);
  return next(error);
}
req.user = user; 


    next();
})


exports.forgetPassword = asyncErrorHandler(async (req , res , next)=>{
 const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new CustomError('User not found', 404));
  }

  const resetToken = user.createResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  const resetURL = `${req.protocol}://${req.get('host')}/api/v1/users/resetpassword/${resetToken}`;
  const message = `We received a password reset request. Use this link to reset your password:\n${resetURL}`;
  try {
    await sendEmail({
      email: user.email,
      subject: 'Password Reset Token',
      message
    });

    res.status(200).json({
      status: 'success',
      message: 'Reset token sent to email'
    });
  } catch (err) {
    user.passwordResetToken = undefined;
    user.passwordResetTokenExpire = undefined;
    await user.save({ validateBeforeSave: false });
    return next(new CustomError('Error sending the email', 500));
  }

});

exports.resetPassword = asyncErrorHandler(async(req , res , next)=>{
    const token = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({passwordResetToken : token , passwordResetTokenExpire : {$gt: Date.now()} });
    if(!user){
        const error = new CustomError('Token is invalid or has expired' , 400);
        next(error);  
    }
    user.password = req.body.password;
    user.confirmPassword = req.body.confirmPassword;
    user.passwordResetToken = undefined; 
    user.passwordResetTokenExpire = undefined;
    user.passwordChangedAt = Date.now();
    user.save(); 

    const logintoken = signToken(user._id); 

    res.status(201).json({
        status : 'success' , 
        logintoken , 
        user 
    });
}); 

// exports.restrict = (role)=>{
//     return (req , res , next)=>{
//         if(req.user.role !== role){
//             const error = new CustomError("No Valid Perrmision" , 403);
//             next(error);
//         }
//         next();
//     }
// }

exports.restrict = (...role)=>{
    return (req , res , next)=>{
        if(!role.includes(req.user.role !== role)){
            const error = new CustomError("No Valid Perrmision" , 403);
            next(error);
        }
        next();
    }
}


// exports.restrictTo = (...allowedRoles) => {
//   return async (req, res, next) => {
//     const user = await User.findById(req.user.id).populate('role'); 

//     if (!user || !allowedRoles.includes(user.role.name || user.role)) {
//       return next(new CustomError('You do not have permission to perform this action', 403));
//     }

//     next();
//   };
// };