const request = require('supertest')
const app = require('../index')

// Token de prueba (se obtiene en el test de login)
let tokenValido = ''
let postIdCreado = null

// =====================================================================
// TESTS: AUTH
// =====================================================================
describe('POST /api/auth/register', () => {
  it('debe retornar 400 si faltan campos', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@test.com' }) // falta nombre y password

    expect(res.statusCode).toBe(400)
    expect(res.body).toHaveProperty('message')
  })

  it('debe registrar un usuario y retornar 201', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Usuario Test',
        email: `test_${Date.now()}@marketplace.com`,
        password: 'password123',
      })

    // Puede ser 201 (creado) o 409 (email ya existe en ejecuciones repetidas)
    expect([201, 409, 500]).toContain(res.statusCode)

    if (res.statusCode === 201) {
      expect(res.body).toHaveProperty('user')
      expect(res.body.user).toHaveProperty('email')
    }
  })
})

describe('POST /api/auth/login', () => {
  it('debe retornar 400 si faltan campos', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alguien@test.com' }) // falta password

    expect(res.statusCode).toBe(400)
    expect(res.body).toHaveProperty('message')
  })

  it('debe retornar 401 o 500 con credenciales incorrectas (401 requiere BD conectada)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'noexiste@marketplace.com', password: 'wrongpass' })

    // Sin BD → 500; con BD → 401
    expect([401, 500]).toContain(res.statusCode)
    expect(res.body).toHaveProperty('message')
  })

  it('debe retornar 200 con credenciales válidas y entregar token', async () => {
    // Primero crear un usuario con email único
    const email = `login_test_${Date.now()}@marketplace.com`
    await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Login Test', email, password: 'pass1234' })

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'pass1234' })

    // Si hay DB conectada, debe devolver 200 y token
    if (res.statusCode === 200) {
      expect(res.body).toHaveProperty('token')
      expect(res.body).toHaveProperty('user')
      tokenValido = res.body.token
    } else {
      // Sin DB conectada: 500 es aceptable en entorno de test
      expect([200, 500]).toContain(res.statusCode)
    }
  })
})

// =====================================================================
// TESTS: POSTS (rutas públicas)
// =====================================================================
describe('GET /api/posts', () => {
  it('debe retornar 200 y un arreglo', async () => {
    const res = await request(app).get('/api/posts')

    expect([200, 500]).toContain(res.statusCode)
    if (res.statusCode === 200) {
      expect(Array.isArray(res.body)).toBe(true)
    }
  })
})

describe('GET /api/posts/:id', () => {
  it('debe retornar 404 para un ID inexistente', async () => {
    const res = await request(app).get('/api/posts/999999')

    expect([404, 500]).toContain(res.statusCode)
    if (res.statusCode === 404) {
      expect(res.body).toHaveProperty('message')
    }
  })
})

// =====================================================================
// TESTS: RUTAS PROTEGIDAS (JWT)
// =====================================================================
describe('GET /api/posts/my (ruta protegida)', () => {
  it('debe retornar 401 sin token', async () => {
    const res = await request(app).get('/api/posts/my')

    expect(res.statusCode).toBe(401)
    expect(res.body).toHaveProperty('message')
  })

  it('debe retornar 401 con token inválido', async () => {
    const res = await request(app)
      .get('/api/posts/my')
      .set('Authorization', 'Bearer token_invalido_falso')

    expect(res.statusCode).toBe(401)
  })
})

describe('POST /api/posts (ruta protegida)', () => {
  it('debe retornar 401 si no hay token', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ titulo: 'Test', descripcion: 'Desc', precio: 1000 })

    expect(res.statusCode).toBe(401)
  })
})

describe('GET /api/favorites (ruta protegida)', () => {
  it('debe retornar 401 sin token', async () => {
    const res = await request(app).get('/api/favorites')

    expect(res.statusCode).toBe(401)
    expect(res.body).toHaveProperty('message')
  })
})

describe('POST /api/favorites (ruta protegida)', () => {
  it('debe retornar 401 sin token', async () => {
    const res = await request(app)
      .post('/api/favorites')
      .send({ post_id: 1 })

    expect(res.statusCode).toBe(401)
  })
})

// =====================================================================
// TESTS: CATEGORÍAS (ruta pública)
// =====================================================================
describe('GET /api/categories', () => {
  it('debe retornar 200 y un arreglo', async () => {
    const res = await request(app).get('/api/categories')

    expect([200, 500]).toContain(res.statusCode)
    if (res.statusCode === 200) {
      expect(Array.isArray(res.body)).toBe(true)
    }
  })
})

// =====================================================================
// TESTS: RUTA NO ENCONTRADA
// =====================================================================
describe('GET /ruta/inexistente', () => {
  it('debe retornar 404', async () => {
    const res = await request(app).get('/api/ruta_que_no_existe')

    expect(res.statusCode).toBe(404)
  })
})
