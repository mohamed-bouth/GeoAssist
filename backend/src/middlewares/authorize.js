function authorize(...roles){

    return (req, res, next) => {

        if (!req.user || !req.user.role) {
            const error = new Error("authentication error!");
            error.name = 'AuthenticationError'
            error.status = 401;
            return next(error);
        }

        if(!roles.includes(req.user.role)){
            const error = new Error("Authorization error!");
            error.name = 'AuthorizationError'
            error.status = 403;
            return next(error);
        }

        next()

    }
}

export default authorize