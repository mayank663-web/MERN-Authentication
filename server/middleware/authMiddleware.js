import jwt from 'jsonwebtoken'

const authMiddleware = async(req,res,next) => {
    const {token} = req.cookies;

    if(!token){
        return res.json({success: false,message:'Uauthorized request'})
    }

    try {
        const decodedToken = jwt.verify(token,process.env.TOKEN_SECRET);

        if(!decodedToken){
            return res.json({success: false,message:'Can not decode token'})
        }

        req.user = {id: decodedToken.id}

        next();

    } catch (error) {
        return res.json({success: false,message:'Uauthorized request'})
    }
}

export default authMiddleware