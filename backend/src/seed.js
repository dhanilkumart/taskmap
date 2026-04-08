/**
 * Manual seed: npm run seed
 * Connects, runs the same seedAll as server startup (fills empty collections only).
 */
require('dotenv').config()
const mongoose = require('mongoose')
const { seedAll } = require('./seedAll')

async function run() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('Set MONGODB_URI in backend/.env')
    process.exit(1)
  }
  await mongoose.connect(uri)
  await seedAll()
  await mongoose.disconnect()
  console.log('Done.')
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
