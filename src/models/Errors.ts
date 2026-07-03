import HTTP_STATUS from '~/constants/httpStatus'

type ErrorType = Record<
  string, //trong cái object này phải có msg, còn lại thêm gì cũng đc
  {
    msg: string
    [key: string]: any
  }
>

export class ErrorWithStatus {
  status: number
  message: string
  constructor({ status, message }: { status: number; message: string }) {
    // status và message đều làm chung công việc là tạo ra 1 thằng lỗi nên cần đưa 2 bọn này về thành obj
    this.status = status
    this.message = message
  }
}

//EntityError là object lỗi hiện có của em
export class EntityError extends ErrorWithStatus {
  errors: ErrorType
  constructor({
    message = 'Validation Errors', //tiêu đề đây là lỗi của Validation
    errors
  }: {
    message?: string // đừng thiếu ?, ? ở đây là default có nghĩa là có message or ko
    errors: ErrorType
  }) {
    super({ message, status: HTTP_STATUS.UNPROCESSABLE_ENTITY }) //new ErrorWithStatus , lỗi mặc định ở đây là 422 và có message = 'Validation Errors'
    this.errors = errors // in ra danh sách lỗi dạng đẹp
  }
}
