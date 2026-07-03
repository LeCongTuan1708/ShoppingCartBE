import jwt from 'jsonwebtoken'
import { reject } from 'lodash'
import { resolve } from 'path'
import { decode } from 'punycode'
import { TokenPayLoad } from '~/models/request/User.requests'

export const signToken = ({
  //hàm này tạo ra chữ kí
  payload,
  // privateKey = process.env.JWT_SECRET,
  privateKey,
  options = { algorithm: 'HS256' }
}: {
  payload: any //
  privateKey: string
  options?: jwt.SignOptions
}) => {
  return new Promise<string>((resolve, reject) => {
    jwt.sign(payload, privateKey as string, options, function (err, token) {
      if (err) throw reject(err)
      else resolve(token as string)
    })
  })
}

export const verifyToken = ({
  token, //
  // privateKey = process.env.JWT_SECRET as string
  privateKey
}: {
  token: string
  privateKey: string // bỏ ?
}) => {
  return new Promise<TokenPayLoad>((resolve, reject) => {
    jwt.verify(token, privateKey, (error, decode) => {
      // hàm nhận vào 1 cái mã, mật khẩu (lỗi, decode là cái thông tin trên jwt)
      if (error) throw reject(error)
      resolve(decode as TokenPayLoad)
    })
  })
}
