//hàm tạo sẵn thư mục upload nếu chưa có
import { Request } from 'express'
import formidable, { File, Files } from 'formidable'
import fs from 'fs' //file system (tạo thư mục, xóa file,...)
import { reject } from 'lodash'
import path, { resolve } from 'path' //path (xử lý đường dẫn)
import { UPLOAD_IMAGE_TEMP_DIR, UPLOAD_VIDEO_DIR } from '~/constants/dir'

export const initFolder = () => {
  ;[UPLOAD_IMAGE_TEMP_DIR, UPLOAD_VIDEO_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
  })
}

export const handleUploadSingleImage = (req: Request) => {
  //tạo thằng formidable để parse (from data - dữ liệu từ form do client gửi lên)
  const form = formidable({
    uploadDir: path.resolve(UPLOAD_IMAGE_TEMP_DIR),
    keepExtensions: true, // giữ lại đuôi file đc gửi lên
    maxFiles: 1,
    maxFileSize: 300 * 1024, //300kb
    //thêm một cái option để kiểm tra file có phải image(custom)
    filter: function ({ name, originalFilename, mimetype }) {
      //name là trường dữ liệu đc gửi lên
      const valid = name === 'image' && Boolean(mimetype?.includes('image/'))
      if (!valid) {
        form.emit('error' as any, new Error('file type is not valid') as any)
      }
      return valid
    }
  })
  //parse dữ liệu từ form của req do client gửi lên
  return new Promise<File>((resolve, reject) => {
    //đầu ra là object File
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.image) {
        return reject(new Error('Image is empty'))
      }
      resolve((files.image as File[])[0]) //files.image là array, lấy phần tử đầu tiên
    })
  })
}

//làm hàm get file name để tương lại mình thay đổi đuôi
//vd: ban đầu người ta gửi mình file abc.png
// mình phải lấy được abc + .jpg
export const getNameFromFullname = (filename: string) => {
  //băm bằng dấu chấm
  const nameArr = filename.split('.') // xóa phần tử ở cuối
  nameArr.pop()
  return nameArr.join('.') //nối lại thành chuỗi
}

export const getExtension = (filename: string) => {
  const nameArr = filename.split('.')
  return nameArr[nameArr.length - 1]
}

export const handleUploadVideo = (req: Request) => {
  //tạo thằng formidable để parse (from data - dữ liệu từ form do client gửi lên)
  const form = formidable({
    uploadDir: path.resolve(UPLOAD_VIDEO_DIR),
    // keepExtensions: true, // giữ lại đuôi file đc gửi lên
    maxFiles: 1,
    maxFileSize: 50 * 1024 * 1024, //300kb
    //thêm một cái option để kiểm tra file có phải image(custom)
    filter: function ({ name, originalFilename, mimetype }) {
      //name là trường dữ liệu đc gửi lên
      const valid = name === 'video' && Boolean(mimetype?.includes('video/'))
      if (!valid) {
        form.emit('error' as any, new Error('file type is not valid') as any)
      }
      return valid
    }
  })
  //parse dữ liệu từ form của req do client gửi lên
  return new Promise<File>((resolve, reject) => {
    //đầu ra là object File
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err)
      if (!files.video) {
        return reject(new Error('Video is empty'))
      }
      //xử lý đuôi file video
      const video = (files.video as File[])[0]
      const ext = getExtension(video.originalFilename as string)

      fs.renameSync(video.filepath, video.filepath + '.' + ext)
      video.newFilename = video.newFilename + '.' + ext

      return resolve(video)
    })
  })
}
