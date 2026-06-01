const jwt = require('jsonwebtoken')
const secretKey = require('./secretKey')

// Middleware: verifica que el token JWT sea válido
const verificarToken = (req, res, next) => {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token no proporcionado. Acceso denegado.' })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, secretKey)
    req.user = decoded // { id, email, nombre }
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expirado. Por favor inicia sesión nuevamente.' })
    }
    return res.status(401).json({ message: 'Token inválido.' })
  }
}

module.exports = { verificarToken }
