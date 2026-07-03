import express from 'express'
import { serveImageController, serveVideoController } from '~/controllers/medias.controllers'
const staticRouter = express.Router()

staticRouter.get(
  '/image/:filename', //
  serveImageController
)
staticRouter.get(
  '/video/:filename', //
  serveVideoController
)
// 'lc:3000/static/image/abc.png'
export default staticRouter
