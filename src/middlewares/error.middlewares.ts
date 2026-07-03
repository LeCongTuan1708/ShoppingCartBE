import { NextFunction, Request, Response } from 'express'
import { omit } from 'lodash'
import HTTP_STATUS from '~/constants/httpStatus'
import { ErrorWithStatus } from '~/models/Errors'

export const defaultErrorHandler = (
  err: any, //
  req: Request,
  res: Response,
  next: NextFunction
) => {
  //lỗi error có thể là bất cứ dạng lỗi nào, mình k lường trước đc
  //nếu là lỗi do mình chủ đích tạo ra thì nó là ErrorWithStatus
  //có status
  if (err instanceof ErrorWithStatus) {
    return res
      .status(err.status) //
      .json(omit(err, ['status']))
  }

  //nếu là lỗi khác thì phải đưa cá property về enumerable true
  Object.getOwnPropertyNames(err).forEach((key) => {
    //lấy danh sách các thuộc tính r duyệt từng thằng
    Object.defineProperty(err, key, { enumerable: true })
  })
  return res
    .status(HTTP_STATUS.INTERNAL_SERVER_ERROR) //
    .json(omit(err, ['stack'])) // ko đc json(err) phải dấu bằng omit, vì khi err nó sẽ lộ hết đường dẫn chỗ sai
  //còn trong quá trình code thì dùng json(err) để biết lỗi ở đâu, còn khi ra sản phẩm thì dùng omit
}
