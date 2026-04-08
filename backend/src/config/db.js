const mongoose = require('mongoose')

async function connectDb() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.warn('[db] MONGODB_URI not set — API serves mock data only.')
    return false
  }
  try {
    await mongoose.connect(uri)
    console.log('[db] Connected to MongoDB Atlas')
    return true
  } catch (err) {
    console.error('[db] Connection failed:', err.message)
    return false
  }
}

function isConnected() {
  return mongoose.connection.readyState === 1
}

module.exports = { connectDb, isConnected }
