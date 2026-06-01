require('dotenv').config()

const secretKey = process.env.JWT_SECRET || 'marketplace_jwt_secret_fallback'

module.exports = secretKey
