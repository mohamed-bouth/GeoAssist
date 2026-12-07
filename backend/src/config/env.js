import "dotenv/config";

const vars = process.env

const env = {
    mongoUri: vars.MONGO_URI,
    port: vars.PORT,
    host: vars.HOST,
    jwtExpiresIn: vars.JWT_EXPIRES_IN,
    jwtSecret: vars.JWT_SECRET,
    refreshTokenExpiresIn: vars.REFRESH_TOKEN_EXPIRES_IN
}

export default env