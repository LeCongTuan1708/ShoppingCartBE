import { Request } from 'express'
import { getNameFromFullname, handleUploadSingleImage, handleUploadVideo } from '~/utils/file'
import sharp from 'sharp'
import { UPLOAD_IMAGE_DIR } from '~/constants/dir'
import fs from 'fs'
class MediasServices {
  //tạo hàm xử lý upload 1 image
  async handleUploadSingleImage(req: Request) {
    const file = await handleUploadSingleImage(req)
    //đưa đường dẫn của file vừa tạo dược vào sharp để xử lý tiếp
    const newFileName = getNameFromFullname(file.newFilename) + '.jpg'
    const newPath = `${UPLOAD_IMAGE_DIR}/${newFileName}`
    const info = await sharp(file.filepath).jpeg().toFile(newPath)
    //xóa file tạm
    fs.unlinkSync(file.filepath)
    //mình k nên trả ra tất cả file nữa, trả ra đường dẫn cho người dùng xem là đủ
    return `http://localhost:3000/static/image/${newFileName}`
  }

  async uploadVideo(req: Request) {
    //
    const video = await handleUploadVideo(req)
    const { newFilename } = video
    return `http://localhost:3000/static/video/${newFilename}`
  }
}

const mediasServices = new MediasServices()
export default mediasServices
