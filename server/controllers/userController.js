import { userModel } from "../models/user.models.js";

export const getUserData = async(req,res) => {
        try {
    
            const user = await userModel.findById(req.user.id)
    
            if(!user){
                return res.json({success: false , message: "User not found"})
            }
    
            res.json({
                success: true,
                userData: {
                    username: user.username,
                    isAccountVerified : user.isAccountVerified,
                }
            })
        } catch (error) {
            return res.json({success: false , message: error.message})
        }

}