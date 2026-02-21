export const authorization = (role) => {
    return async (req, res, next) => {
        const user = req.user?.user || req.user;
        
        if (!user) return res.status(401).send({ status: "error", error: "No autorizado" });
        
        if (user.role !== role) {
            return res.status(403).send({ 
                status: "error", 
                message: `Acceso denegado. Tu rol es ${user.role} y se requiere rol ${role}` 
            });
        }
        next();
    }
}