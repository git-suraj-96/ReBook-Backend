const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const handleUserSignup = async (req, res) =>{
    try{
        const {userFullName, userMobileNumber, userEmail, userPassword} = req.body;
        const userExist = await userModel.findOne({userEmail: userEmail});
        if(userExist){
            return res.json({
                success: false,
                message: "User already exist."
            })
        };
        
        const hashedPassword = await bcrypt.hash(userPassword, 10);
        
        
        const createdUser = await userModel.create({
            userName: userFullName,
            userMobile: userMobileNumber,
            userEmail: userEmail,
            userPassword: hashedPassword,
        });

        if(createdUser){
            const token = jwt.sign({email: userEmail}, process.env.JWT_SECRET);
            return res.json({
                success: true,
                token: token,
                message: `Welcome ${userFullName} to ReBook`,
                userRole: createdUser.userType
            })
        }else{
            return res.json({
                success: false,
                message: "Something went wrong"
            })
        }

    }catch(err){
        console.log(err.message);
        return res.json({
            success: false,
            message:"Internal Server Error. "+err.message
        })
    }
};

const handleLogin = async (req, res) =>{
    try{
        const {userEmail, userPassword} = req.body;
        const user = await userModel.findOne({userEmail: userEmail});
        if(!user){
            return res.json({
                success: false,
                message: "User does'not exist."
            });
        }

        const matchedPassword = await bcrypt.compare(userPassword, user.userPassword);
        if(!matchedPassword){
            return res.json({
                success: false,
                message: "Email or Password is wrong."
            })
        }
        const token = jwt.sign({email: userEmail}, process.env.JWT_SECRET);
        return res.json({
            success: true,
            message: `Welcome ${user.userName} to ReBook`,
            token: token,
            userRole: user.userType
        });

    }catch(err){
        console.log(err.message);
        return res.json({
            success: false,
            message: err.message
        })
    }
};

const verify = async(req, res) =>{
    try{
        const {token} = req.body;
        if(!token) return res.status(401).json({success: false, message: "something is missing"});
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        const user = await userModel.findOne({userEmail: decode.email});
        if(!user) return res.status(401).json({success: false, message: "User not found"});
        return res.status(201).json({success: true, role: user.userType});
    }catch(err){
        console.log(err);
        console.log("This errro is coming from user.controller.js file and from verify routes");
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        })
    }
}

module.exports = {handleUserSignup, handleLogin, verify};