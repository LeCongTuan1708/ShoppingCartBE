import { NextFunction, Request, Response } from 'express'
import { validationResult } from 'express-validator'
import {
  ChangePasswordReqBody,
  EmailVerifyReqQuery,
  ForgotPasswordReqBody,
  LoginReqBody,
  LogoutReqBody,
  RefreshTokenReqBody,
  RegisterReqBody,
  ResetPasswordReqBody,
  TokenPayLoad,
  UpdateMeReqBody,
  VerifyForgotPasswordTokenReqBody
} from '~/models/request/User.requests'
import { ParamsDictionary } from 'express-serve-static-core'
import usersServices from '~/services/users.services'
import { ErrorWithStatus } from '~/models/Errors'
import HTTP_STATUS from '~/constants/httpStatus'
import { USERS_MESSAGES } from '~/constants/messages'
import { verify } from 'crypto'
import { UserVerifyStatus } from '~/constants/enums'
import { result } from 'lodash'

export const loginController = async (
  req: Request<ParamsDictionary, any, LoginReqBody>, //
  res: Response
) => {
  //code mà vào được đây tức là dữ liệu truyền lên ngon
  //body có email và password ngon, chỉ cần kiểm tra đúng không thôi
  const result = await usersServices.login(req.body)
  //gửi result cho client
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGIN_SUCCESS,
    result //access vaf refresh để nó truy cập
  })
}

export const registerController = async (
  req: Request<ParamsDictionary, any, RegisterReqBody>, //
  res: Response,
  next: NextFunction
) => {
  //nếu như có phát sinh lỗi

  //

  //kiểm tra tính đúng của dữ liệu có liên quan đến database
  // ***ở controller dữ liệu đã sạch và đủ
  // - kiểm tra email này đã có người sử dụng chưa ?
  const isExisted = await usersServices.checkEmailExist(req.body.email)
  if (isExisted) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY, //422 cái này nằm ở file httpErrors.ts
      message: USERS_MESSAGES.EMAIL_ALREADY_EXISTS
    })
  }
  // - tạo user mới trên database (đụng tới database thì code ở controller)
  const result = await usersServices.register(req.body)
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.REGISTER_SUCCESS,
    result
  })
  //response đóng gói kết quả
}

export const logoutController = async (
  req: Request<ParamsDictionary, any, LogoutReqBody>, //
  res: Response
) => {
  const { user_id: user_id_ac } = req.decode_authorization as TokenPayLoad
  const { user_id: user_id_rf } = req.decode_refresh_token as TokenPayLoad
  if (user_id_ac !== user_id_rf) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED,
      message: USERS_MESSAGES.REFRESH_TOKEN_IS_INVALID
    })
  }
  const { refresh_token } = req.body
  //kiểm tra xem rf còn trên hệ thống không ?
  await usersServices.checkRefreshToken({
    user_id: user_id_rf,
    refresh_token
  })
  //nếu còn bth mình xóa
  await usersServices.logout(refresh_token) // xóa rf khỏi hệ thống

  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.LOGOUT_SUCCESS
  })
}

export const emailVerifyController = async (
  req: Request<ParamsDictionary, any, any, EmailVerifyReqQuery>, //vị trí thứ 4
  res: Response
) => {
  const { email_verify_token } = req.query
  const { user_id } = req.decode_email_verify_token as TokenPayLoad
  //kiểm tra xem user_id này có còn sở hữu mã email_verify_token này không ?
  await usersServices.checkEmailVerifyToken({ user_id, email_verify_token })
  //nếu còn thì mình đổi trạng thái verify của account
  await usersServices.verifyEmail
  //nếu oke hết thì sao
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.EMAIL_VERIFY_SUCCESS
  })
}

export const resendEmailVerifyController = async (
  req: Request, //
  res: Response
) => {
  const { user_id } = req.decode_authorization as TokenPayLoad
  const verifyStatus = await usersServices.getUserVerifyStatus(user_id)
  if (verifyStatus == UserVerifyStatus.Verified) {
    return res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.EMAIL_ALREADY_VERIFIED_BEFORE
    })
  }
  //// nếu mà trạng thái hiện tại là banned rồi thì xin làm gì
  if (verifyStatus == UserVerifyStatus.Banned) {
    return res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.ACCOUNT_HAS_BEEN_BANNED
    })
  }
  //nếu chưa verify thì gửi mã
  if (verifyStatus == UserVerifyStatus.Unverified) {
    usersServices.resendEmailVerifyToken(user_id)
    return res.status(HTTP_STATUS.OK).json({
      message: USERS_MESSAGES.CHECK_YOUR_EMAIL
    })
  }
}

export const forgotPasswordController = async (
  req: Request<ParamsDictionary, any, ForgotPasswordReqBody>, //
  res: Response
) => {
  const { email } = req.body
  //Kiểm tra xem email có tồn tại k
  const isExisted = await usersServices.checkEmailExist(email)
  if (!isExisted) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNAUTHORIZED, //401
      message: USERS_MESSAGES.USER_NOT_FOUND
    })
  }
  //nếu có tồn tại thì tạo link reset password và gửi vào email
  await usersServices.forgotPassword(email)
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.CHECK_YOUR_EMAIL
  })
}

export const verifyForgotPasswordController = async (
  req: Request<ParamsDictionary, any, VerifyForgotPasswordTokenReqBody>, //
  res: Response
) => {
  //Người ta đưa mã cho mình và muốn biết mã dã verify hay chưa
  //mình đã verify có nghĩa là mã do mình tạo ra
  //nhưng mình phải xem thử mã này là cũ hay mới trong hệ thống
  //tức là trong database có còn mã này nữa hay không
  //tức là user_id có còn sỡ hữu forgot_password_token này không
  const { user_id } = req.decoded_forgot_password_token as TokenPayLoad
  const { forgot_password_token } = req.body
  await usersServices.checkForgotPasswordToken({
    user_id,
    forgot_password_token
  })
  //nếu có thông tin thì ok
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.VERIFY_FORGOT_PASSWORD_TOKEN_SUCCESS
  })
}

export const resetPasswordController = async (
  req: Request<ParamsDictionary, any, ResetPasswordReqBody>, //
  res: Response
) => {
  //kiểm tra xem forgot_password_token có còn khớp với user_id nữa không?
  //nếu còn thì tiến hành đổi mật khẩu mưới do req cung cấp
  //xong thì res
  const { user_id } = req.decoded_forgot_password_token as TokenPayLoad
  const { forgot_password_token, password } = req.body
  await usersServices.checkForgotPasswordToken({
    user_id,
    forgot_password_token
  })

  await usersServices.resetPassword({ user_id, password })
  //xong thì res
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.RESET_PASSWORD_SUCCESS
  })
}

export const getMeController = async (
  req: Request, //
  res: Response
) => {
  const { user_id } = req.decode_authorization as TokenPayLoad
  const userInfor = await usersServices.getMe(user_id)
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.GET_ME_SUCCESS,
    result: userInfor
  })
}

export const updateMeController = async (req: Request<ParamsDictionary, any, UpdateMeReqBody>, res: Response) => {
  //
  const { user_id } = req.decode_authorization as TokenPayLoad
  const verifyStatus = await usersServices.getUserVerifyStatus(user_id)
  //chưa verify thì k cho update
  if (verifyStatus != UserVerifyStatus.Verified) {
    throw new ErrorWithStatus({
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY, //422
      message: USERS_MESSAGES.USER_NOT_VERIFIED
    })
  }
  //nếu verify thì tiến hành update
  const userInfor = await usersServices.updateMe({
    user_id,
    payload: req.body //payload là nội dung cần update
  })
  //update thành công thì gửi thông tin user đã update
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.UPDATE_PROFILE_SUCCESS,
    result: userInfor
  })
}

export const changePasswordController = async (
  req: Request<ParamsDictionary, any, ChangePasswordReqBody>,
  res: Response,
  next: NextFunction
) => {
  const { user_id } = req.decode_authorization as TokenPayLoad //lấy user_id từ decoded_authorization của access_token
  const { password, old_password } = req.body //lấy old_password và password từ req.body
  //kiểm tra xem old_password có đúng với password có trong database không trong db không
  //vừa tìm vừa update nếu có
  const result = await usersServices.changePassword({
    user_id,
    old_password,
    password
  }) //chưa code changePassword
  return res.json(result)
}

export const refreshTokenController = async (
  req: Request<ParamsDictionary, any, RefreshTokenReqBody>,
  res: Response
) => {
  //Kiểm tra refresh_token còn tồn tại trên hệ thống không
  const { user_id } = req.decode_authorization as TokenPayLoad
  const { refresh_token } = req.body
  await usersServices.checkRefreshToken({ user_id, refresh_token })
  //Kiểm tra xong thì tiến hành tạo ra ac và rf mới và gửi client
  const result = await usersServices.refreshToken({
    user_id,
    refresh_token
  }) // hàm phải trả ra ac và rf mới
  return res.status(HTTP_STATUS.OK).json({
    message: USERS_MESSAGES.REFRESH_TOKEN_SUCCESS,
    result
  })
}
