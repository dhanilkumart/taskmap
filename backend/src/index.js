require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { connectDb, isConnected } = require('./config/db')
const { seedAll } = require('./seedAll')
const apiRouter = require('./routes/api')

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors({ origin: true, credentials: true }))
app.use(express.json())
app.use('/api', apiRouter)

async function start() {
  await connectDb()
  if (isConnected()) {
    try {
      await seedAll()
    } catch (e) {
      console.error('[seed]', e)
    }
  }
  app.listen(PORT, () => {
    console.log(`TaskMap API http://localhost:${PORT}`)
  })
}

start().catch((e) => {
  console.error(e)
  process.exit(1)
})
