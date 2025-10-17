const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
// Schema
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please enter your name.']
  },
  email: {
    type: String,
    required: [true, 'Please enter an email.'],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, 'Please enter a valid email.']
  },
  photo: String,
  password: {
    type: String,
    required: [true, 'Please enter a password.'],
    minlength: 8,
    select: false
  },
  confirmPassword: {
    type: String,
    required: [true, 'Please confirm your password.'],
    validate: {
      validator: function (val) {
        return val === this.password;
      },
      message: 'Password & confirm password do not match'
    }
  },
  passwordChangedAt: {
    type: Date,
   // default: new Date('2027-01-01')
  } , 

  passwordResetToken : String , 
  passwordResetTokenExpire : Date , 
  role: {
    type:String , 
    enum : ['user' , 'admin'] , 
    default : 'user'
  }
});

// Encrypt password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  this.confirmPassword = undefined;
  next();
});

// Compare password in DB
userSchema.methods.comparePasswordInDb = async function (pswd, pswdDb) {
  return await bcrypt.compare(pswd, pswdDb);
};

// Check if password changed after token was issued
userSchema.methods.isPasswordIsChanged = function (JWTTime) {
  if (this.passwordChangedAt) {
    const pswdChangedTimeStamp = parseInt(this.passwordChangedAt.getTime() / 1000, 10);
    console.log(this.passwordChangedAt, JWTTime);
    return JWTTime < pswdChangedTimeStamp;
  }
  return false;
};
userSchema.methods.createResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(32).toString('hex'); 
  this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetTokenExpire = Date.now() + 10 * 60 * 1000; 
  console.log(resetToken , this.passwordResetToken); 
  return resetToken;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
