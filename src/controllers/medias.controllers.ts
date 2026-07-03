import { error } from 'console'
import { Request, Response } from 'express'
import formidable from 'formidable'
import { result } from 'lodash'
import path, { resolve } from 'path'
import { UPLOAD_IMAGE_DIR, UPLOAD_VIDEO_DIR } from '~/constants/dir'
import HTTP_STATUS from '~/constants/httpStatus'
import { USERS_MESSAGES } from '~/constants/messages'
import mediasServices from '~/services/medias.services'
import { handleUploadSingleImage } from '~/utils/file'
export const uploadSingleImageController = async (
  req: Request, //
  res: Response
) => {
  const files = await mediasServices.handleUploadSingleImage(req) // chú ý phải có await
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.UPLOAD_IMAGE_SUCCESS,
    result: files
  })
}

export const serveImageController = async (
  req: Request, //
  res: Response
) => {
  const { filename } = req.params
  return res.sendFile(path.resolve(UPLOAD_IMAGE_DIR, filename), (error) => {
    if (error) {
      return res.status((error as any).status).send('file not found')
    }
  })
}

export const uploadVideoController = async (
  req: Request, //
  res: Response
) => {
  const url = await mediasServices.uploadVideo(req) //hàm này chưa code
  return res.json({
    message: USERS_MESSAGES.UPLOAD_VIDEO_SUCCESS,
    return: url
  })
}

export const serveVideoController = async (
  req: Request, //
  res: Response
) => {
  const { filename } = req.params
  return res.sendFile(path.resolve(UPLOAD_VIDEO_DIR, filename), (error) => {
    if (error) {
      return res.status((error as any).status || 500).send('file not found')
    }
  })
}
