export class ApiError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}
export const unavailable = () => new ApiError(503, 'GENERATION_DISABLED', '生成服务暂未启用，请联系管理员。')
