import "dotenv/config";

const vars = process.env

const env = {
    mongoUri: vars.MONGO_URI,
    port: vars.PORT,
    host: vars.HOST
}

export default env