// =====================
// AUTH QUERIES
// =====================
const getUserByEmail = 'SELECT * FROM usuarios WHERE email = $1'
const createUser = `
  INSERT INTO usuarios (nombre, email, password)
  VALUES ($1, $2, $3)
  RETURNING id, nombre, email, created_at
`
const getUserById = `
  SELECT id, nombre, email, created_at
  FROM usuarios WHERE id = $1
`

// =====================
// POSTS QUERIES
// =====================
const getAllPosts = `
  SELECT p.*, u.nombre AS usuario, c.nombre AS categoria
  FROM publicaciones p
  JOIN usuarios u ON p.user_id = u.id
  LEFT JOIN categorias c ON p.category_id = c.id
  ORDER BY p.created_at DESC
`
const getPostById = `
  SELECT p.*, u.nombre AS usuario, c.nombre AS categoria
  FROM publicaciones p
  JOIN usuarios u ON p.user_id = u.id
  LEFT JOIN categorias c ON p.category_id = c.id
  WHERE p.id = $1
`
const getPostsByUser = `
  SELECT p.*, c.nombre AS categoria
  FROM publicaciones p
  LEFT JOIN categorias c ON p.category_id = c.id
  WHERE p.user_id = $1
  ORDER BY p.created_at DESC
`
const createPost = `
  INSERT INTO publicaciones (titulo, descripcion, precio, imagen_url, category_id, user_id)
  VALUES ($1, $2, $3, $4, $5, $6)
  RETURNING *
`
const updatePost = `
  UPDATE publicaciones
  SET titulo = $1, descripcion = $2, precio = $3, imagen_url = $4, category_id = $5
  WHERE id = $6 AND user_id = $7
  RETURNING *
`
const deletePost = `
  DELETE FROM publicaciones WHERE id = $1 AND user_id = $2
`

// =====================
// FAVORITES QUERIES
// =====================
const getFavoritesByUser = `
  SELECT p.*, u.nombre AS usuario, c.nombre AS categoria
  FROM favoritos f
  JOIN publicaciones p ON f.post_id = p.id
  JOIN usuarios u ON p.user_id = u.id
  LEFT JOIN categorias c ON p.category_id = c.id
  WHERE f.user_id = $1
  ORDER BY f.created_at DESC
`
const addFavorite = `
  INSERT INTO favoritos (user_id, post_id)
  VALUES ($1, $2)
  RETURNING *
`
const removeFavorite = `
  DELETE FROM favoritos WHERE user_id = $1 AND post_id = $2
`
const checkFavorite = `
  SELECT id FROM favoritos WHERE user_id = $1 AND post_id = $2
`

// =====================
// CATEGORIES QUERIES
// =====================
const getAllCategories = 'SELECT * FROM categorias ORDER BY id'

module.exports = {
  // auth
  getUserByEmail,
  createUser,
  getUserById,
  // posts
  getAllPosts,
  getPostById,
  getPostsByUser,
  createPost,
  updatePost,
  deletePost,
  // favorites
  getFavoritesByUser,
  addFavorite,
  removeFavorite,
  checkFavorite,
  // categories
  getAllCategories,
}
