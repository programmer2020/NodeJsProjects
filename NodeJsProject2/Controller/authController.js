const User = require('./../Models/userModel');
const asyncErrorHandler = require('./../Utils/asyncErrorHandler');
const jwt = require('jsonwebtoken'); 
const CustomError = require('./../Utils/CustomError');
const { promisify } = require('util');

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