import { NextFunction, Request, Response } from 'express'
import { ValidationChain, validationResult } from 'express-validator'
import { RunnableValidationChains } from 'express-validator/lib/middlewares/schema'
import HTTP_STATUS from '~/constants/httpStatus'
import { EntityError, ErrorWithStatus } from '~/models/Errors'

export const validate = (validation: RunnableValidationChains<ValidationChain>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await validation.run(req) //chạy checkSchema và lưu lỗi req
    const error = validationResult(req) //khui lỗi ra
    //nếu k có lỗi thì qua bước tiếp theo, k check nữa
    if (error.isEmpty()) {
      return next()
    }
    //nếu có lỗi thì tổng hợp lỗi lại
    //hầu hết các lỗi là 422
    const errorObject = error.mapped() // đây là thằng lỗi ban đầu xấu quắc
    const entityError = new EntityError({
      errors: {}
    }) //đây là cấu trúc lỗi đẹp mình muốn trả về
    //tí nữa mình sẽ độ lại cái errorObject này
    for (const key in errorObject) {
      const { msg } = errorObject[key] // duyệt qua từng thuộc tính của errObjet
      if (
        msg instanceof ErrorWithStatus && // nếu msg là lỗi ErrorWithStatus và msg có status khác mã 422
        msg.status !== HTTP_STATUS.UNAUTHORIZED //422
      ) {
        return next(msg) // thì ném cho ErrorHandler Tổng
      }
      entityError.errors[key] = msg // ban đầu thi nó sẽ duyệt qua từng cái key trong lỗi xấu r nó lấy key đó bỏ vào lỗi đẹp, với điều kiện nó phải là msg
    }
    return next(entityError)
  }
}
