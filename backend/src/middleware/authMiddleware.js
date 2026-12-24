const jwt=require("jsonwebtoken");
const protect =(req,res,next)=>{
    try{
        const authHeader=req.headers.authorization;
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message:"Not Authorized"
            });
        }
        // here split - word 0 is bearer and word 2 is token part so token contains only token
        const token=authHeader.split(" ")[1];
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        // putting decoded userId into req,userid so that controller can know what user it is 
        req.userId=decoded.userId;
        next();
    }
    catch(error){
        res.status(401).json({
            message:"Invalid or expired token!"
        });
    }
}
module.exports=protect;