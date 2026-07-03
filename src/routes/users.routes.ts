import { verify } from 'crypto'
import express from 'express'
import { access } from 'fs'
import {
  changePasswordController,
  emailVerifyController,
  forgotPasswordController,
  getMeController,
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
  resendEmailVerifyController,
  resetPasswordController,
  updateMeController,
  verifyForgotPasswordController
} from '~/controllers/users.controllers'
import { filterMiddleware } from '~/middlewares/common.middlewares'
import {
  accessTokenValidator,
  changePasswordValidator,
  emailVerifyTokenValidator,
  forgotPasswordTokenValidator,
  forgotPasswordValidator,
  loginValidator,
  refreshTokenValidator,
  registerValidator,
  resetPasswordValidator,
  updateMeValidator
} from '~/middlewares/users.middlewares'
import RefreshToken from '~/models/RefreshToken.schema'
import { ChangePasswordReqBody, UpdateMeReqBody } from '~/models/request/User.requests'
import { wrapAsync } from '~/utils/handler'
const usersRoute = express.Router()

/* login
path: users/login
method: POST 
Request: headers(ngta cho mk mình gửi lên lại server) body() param query
body: {
    email: string
    password: string
}
loginValidator: kiểm tra email và password
loginController: đóng gói kiện và gửi kết quả
*/
usersRoute.post('/login', loginValidator, wrapAsync(loginController)) // loginValidator ktr 2 giá trị email và password
//loginController này chỉ là ghi chú

/*register
path: users/register
method: post
body:{
    email: string,
    name: string,
    password: string,
    confirm_password: string,
    date_of_birth: ISO8601
    date_of_
}
*/
usersRoute.post(
  '/register',
  registerValidator, //
  wrapAsync(registerController)
)

/*Logout
path: /users/logout
method: post
headers{
  Authorization: 'Bearer access_token'//access-token k lưu vào trong body mà sẽ đưa vào headers để nó biết đc mình là ai
}
body:{
  refresh_token: string,// rồi nó sẽ trả mình cái thẻ đó
}    
*/
usersRoute.post(
  '/logout', //
  accessTokenValidator,
  refreshTokenValidator,
  wrapAsync(logoutController)
)

/*verify-email
khi người dùng nhấn vào trong email sẽ lập tức gửi token lên route này
mình sẽ verify token thông qua link này và verify người dùng
path: /users/verify-email/?email_verify_token=string
method: GET
*/

usersRoute.get(
  '/verify-email/', //
  emailVerifyTokenValidator,
  wrapAsync(emailVerifyController)
)

/*Resend email verify token
des: khi người dùng k nhận đo email verify token thì có thể gửi lại
path: /users/resend-verify-email
method: POST
headers: {
  Authorization: 'Bearer access_token'
}
*/
usersRoute.post(
  '/resend-verify-email', //
  accessTokenValidator, // hàm làm gòi, khỏe ghe
  wrapAsync(resendEmailVerifyController)
)

/*Forgot password
des: khi người dùng quên mật khẩu có thể gửi yêu cầu lại mật khẩu, ta tạo link gửi vào email
path: /users/forgot-password
method: POST
body: {
  email:string
}

*/

usersRoute.post(
  '/forgot-password', //
  forgotPasswordValidator,
  wrapAsync(forgotPasswordController)
)

/*Verify-forgot-password
des: khi người dùng vào mail click vào để verify, họ sẽ gủi
forgot_password_token cho frontend, frontend sẽ gửi token này lên
sever để verify nếu oke thì hiển thị form nhập mật khẩu mới
path: /users/verify-forgot-password
method: POST
body:{
  forgot_password_token: string
}
*/
usersRoute.post(
  '/verify-forgot-password', //
  forgotPasswordTokenValidator, //kiểm tra verify-forgot-password trong body
  wrapAsync(verifyForgotPasswordController)
)

/*reset-password
des: Frontend sẽ gửi password và confirm_password, kèm với forgot_password_token
lên cho backend tiến hành xác thực và đổi mật khẩu
path: /users/reset-password
methood: PORT
body:{
pass}

*/
usersRoute.post(
  '/reset-password', //
  forgotPasswordTokenValidator, // hàm kiểm tra mã
  resetPasswordValidator, // kiểm tra password và confirm_
  wrapAsync(resetPasswordController)
)

//login | forgot-password | reset-password | login

/*getme
des: lấy thông tin của chính mifnnh, của user đang đăng nhập
path: /users/me
method: POST
headers{
  Authorization: 'Bearer access_token'
}
*/

usersRoute.post(
  '/me',
  accessTokenValidator, //
  wrapAsync(getMeController)
)

/*
des: update profile của user
path: '/me'
method: patch
Header: {Authorization: Bearer <access_token>}
body: {
  name?: string
  date_of_birth?: Date
  bio?: string // optional
  location?: string // optional
  website?: string // optional
  username?: string // optional
  avatar?: string // optional
  cover_photo?: string // optional}
*/

usersRoute.patch(
  '/me', //
  accessTokenValidator,
  updateMeValidator,
  filterMiddleware<UpdateMeReqBody>([
    'avatar',
    'bio',
    'cover_photo',
    'date_of_birth',
    'location',
    'name',
    'username',
    'website'
  ]),
  wrapAsync(updateMeController)
)

/*change-password
des: khi người dùng đã 'đăng nhập' muốn đổi mật khẩu
path: /users/change-password
method: PUT
headers{
  Authorization: 'Bearer access_token'
}
body{
  old_password: string,
  password: string,
  confirm_password: string
}
*/

usersRoute.put(
  '/change-password', //
  accessTokenValidator, //có rồi không làm nữa
  changePasswordValidator, //kiểm tra old_password, password, cofirm_password
  // filterMiddleware<ChangePasswordReqBody>([]) // này là lọc dữ liệu
  wrapAsync(changePasswordController)
)

/* RefreshToken
des: khi max access_token hết hạn thì client sẽ gữi refresh_token lên để xin
access_token và refresh_token mới
path: 'users/refresh-token'
method: POST
body:{
  refresh_token: string
}
*/
usersRoute.post(
  '/refresh-token', //
  refreshTokenValidator,
  wrapAsync(refreshTokenController)
)
//vì đây là route patch nên ngta truyền thiếu 1 trong các prop trên cũng k sao
export default usersRoute
