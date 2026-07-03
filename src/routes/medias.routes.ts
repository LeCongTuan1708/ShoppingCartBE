import express from 'express'
import { wrap } from 'lodash'
import { uploadSingleImageController, uploadVideoController } from '~/controllers/medias.controllers'
import { accessTokenValidator } from '~/middlewares/users.middlewares'
import { wrapAsync } from '~/utils/handler'

const mediasRoutes = express.Router()

/*upload-image (single image)
des: người dùng gửi form có chứa hình ảnh lên server
server lưu trữ hình ảnh trên vào hệ thống
path: /medias/upload-image
method: POST
*/
mediasRoutes.post(
  '/upload-image', //
  accessTokenValidator,
  wrapAsync(uploadSingleImageController)
)

mediasRoutes.post(
  '/upload-video', //
  accessTokenValidator,
  wrapAsync(uploadVideoController)
)

export default mediasRoutes
