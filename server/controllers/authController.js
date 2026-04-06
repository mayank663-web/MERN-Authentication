import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken';
import { userModel } from '../models/user.models.js';
import transporter from '../config/nodemailer.js';

export const register = async(req,res) => {

    const {username,email,password} = req.body;

    if(!username || !email || !password){
        return res.json({success: false, message: "All fields are required"})
    }
    
    try {

        const existingUser = await userModel.findOne({email})

        if(existingUser){
            return res.json({success: false, message: "User already exists"})
        }

        const hashedPassword = await bcrypt.hash(password,10);

        const user = await userModel.create({
            username,
            email,
            password : hashedPassword
        })

        // const createduser = await user.findById(user._id).select("-password");

        const token = jwt.sign({id: user._id},process.env.TOKEN_SECRET , {expiresIn: '7d'})

        res.cookie('token',token , {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge : 7*24*60*60*1000
        })

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: "Welcome",
            text: 'WELCOME! Your account has been successfully created'
        }

        await transporter.sendMail(mailOptions)

        return res.json({success: true})

    } catch (error) {
        return res.json({success: false,message: error.message})
    }    


}

export const login = async(req,res) => {
    const {email,password} = req.body;

    if(!email || ! password){
        return res.json({
            success: false,
            message: 'All fields are required'
        })
    }

    try {
        const user = await userModel.findOne({email})

        if(!user){
            return res.json({success: false,message:'Invalid email or password'})
        }

        const isMatch = await bcrypt.compare(password, user?.password)

        if(!isMatch){
            return res.json({success: false,message: 'Invalid email or password'})
        }

        const token = jwt.sign({id: user._id},process.env.TOKEN_SECRET , {expiresIn: '7d'})

        res.cookie('token',token , {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge : 7*24*60*60*1000
        })

        return res.json({success: true})

    } catch (error) {
        return res.json({success: false,message: error.message})
    }

}

export const logOut = async(req,res) => {
    try {
        res.clearCookie('token',{
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        })

        return res.json({success: true, message: "Logged Out"})

    } catch (error) {
        return res.json({success: false,message: error.message})
    }
}

export const sendVerifyOtp = async(req,res) => {
    try {
        const user = await userModel.findById(req.user.id)

        if(user.isAccountVerified){
            return res.json({success: false , message: "Account is already verified"})
        }

        const Otp = String(Math.floor(100000 + Math.random() * 900000))

        user.verifyOTP = Otp;
        user.verifyOTPExpireAt = Date.now() + 24*60*60*1000;

        await user.save();

        const mailOption = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Account Verification OTP",
            text: `Your OTP id ${Otp}. Verify your account using this OTP.`
        }

        await transporter.sendMail(mailOption);

        res.json({success: true, message: 'Verification OTP sent on Email'})
        
    } catch (error) {
         return res.json({success: false,message: error.message})
    }
}

export const verifyEmail = async (req, res) => {
  try {
    const { Otp } = req.body;

    if (!Otp) {
      return res.json({ success: false, message: 'Missing Details' });
    }

    const user = await userModel.findById(req.user.id);

    if (!user) {
      return res.json({ success: false, message: 'User not found' });
    }

    if (user.verifyOTP === '' || user.verifyOTP !== Otp) {
      return res.json({ success: false, message: 'Invalid OTP' });
    }

    if (user.verifyOTPExpireAt < Date.now()) {
      return res.json({ success: false, message: 'OTP Expired' });
    }

    user.isAccountVerified = true;
    user.verifyOTP = '';
    user.verifyOTPExpireAt = 0;

    await user.save();
    return res.json({ success: true, message: 'Email Verified Successfully' });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

export const isAuthenticated = async(req,res) => {
    try {
        return res.json({success: true})
    } catch (error) {
        return res.json({success: false,message:error.message})
    }
}

export const sendResetOtp = async(req,res) => {
    const {email} = req.body;

    if(!email){
        return res.json({success: false,message:'Email is required'})
    }

    try {

        const user = await userModel.findOne({email})

        if(!user){
            return res.json({success: false,message:'User does not exist'})
        }

        const Otp = String(Math.floor(100000 + Math.random() * 900000))

        user.verifyOTP = Otp;
        user.verifyOTPExpireAt = Date.now() + 15*60*60*1000;

        await user.save();

        const mailOption = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Password Reset OTP",
            text: `Your OTP for resetting your password is ${Otp}. Use this OTP to proceed with resetting your password.`
        }

        await transporter.sendMail(mailOption);

        res.json({success: true, message: 'OTP sent to email'})

    } catch (error) {
        return res.json({success: false,message:error.message})
    }
}

export const resetPassword = async(req,res) => {
    const {email,Otp,newPassword} = req.body;

    if(!email ||!Otp || !newPassword){
        return res.json({success: false,message: 'All Fields are required'})
    }

    try {
        
        const user = await userModel.findOne({email});

        if(!user){
            return res.json({success: false,message:'User does not exist'})
        }

        if(user.resetOTP === "" || user.resetOTP !== Otp){
            return res.json({success: false,message: 'Invalid Otp'})
        }

        if(user.resetOtpExpireAt < Date.now()){
            return res.json({success: false,message:'OTP Expires'})
        }

        const hashedPassword = await bcrypt.hash(newPassword,10)

        user.password = hashedPassword;
        user.resetOTP = '';
        user.resetOtpExpireAt = 0;

        await user.save();

        return res.json({success: true,message:'Password has been changed Successfully'})

    } catch (error) {
        return res.json({success: false,message:error.message})
    }
}
