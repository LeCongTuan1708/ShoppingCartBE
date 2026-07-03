import express from 'express'
import userRoutes from './routes/users.routes'
import DatabaseServices from './services/database.services'
import { defaultErrorHandler } from './middlewares/error.middlewares'
import mediaRoutes from './routes/medias.routes'
import mediasRoutes from './routes/medias.routes'
import staticRouter from './routes/static.routes'
import { initFolder } from './utils/file'

//lấy từ database.services qua
const app = express() //dựng server lên
const PORT = 3000
//
initFolder()
DatabaseServices.connect()

app.use(express.json())
app.use('/users', userRoutes)
app.use('/medias', mediasRoutes)
app.use('/static', staticRouter)

//Error Handler tổng
app.use(defaultErrorHandler)
//cho app mở cổng đón khách ở PORT
app.listen(PORT, () => {
  console.log(`Project này đang chạy trên localhost:${PORT}`)
})
