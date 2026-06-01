require('dotenv').config()
const express = require('express')
const cors = require('cors')

// Routers
const authRouter = require('./routes/auth')
const postsRouter = require('./routes/posts')
const favoritesRouter = require('./routes/favorites')
const categoriesRouter = require('./routes/categories')

const app = express()
const PORT = process.env.PORT || 3000

// =====================
// MIDDLEWARES GLOBALES
// =====================
app.use(cors())
app.use(express.json())

// =====================
// RUTAS
// =====================
app.use('/api/auth', authRouter)
app.use('/api/users', authRouter)      // /api/users/me usa el mismo router
app.use('/api/posts', postsRouter)
app.use('/api/favorites', favoritesRouter)
app.use('/api/categories', categoriesRouter)

// Ruta raíz de comprobación
app.get('/', (req, res) => {
  res.json({ message: 'Marketplace API funcionando correctamente 🚀', version: '1.0.0' })
})

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada.' })
})

// =====================
// INICIAR SERVIDOR
// =====================
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
  })
}

module.exports = app
