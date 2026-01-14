import { Schema, Error, model } from 'mongoose'
import validator from 'validator'
import bcrypt from 'bcrypt'

const cartSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'products',
      required: [true, '商品必填'],
    },
    quantity: {
      type: Number,
      required: [true, '數量必填'],
      min: [1, '數量最少是 1'],
    },
  },
  {
    versionKey: false,
  },
)
const schema = new Schema(
  {
    account: {
      type: String,
      required: [true, '帳號必填'],
      minlength: [4, '最少4個字'],
      maxlength: [20, '最多20個字'],
      unique: true,
      trim: true,
      validate: {
        validator(value) {
          return validator.isAlphanumeric(value)
        },
        message: '帳號只能是英、數字',
      },
    },
    cart: {
      type: [cartSchema],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    password: {
      type: String,
      required: [true, '密碼必填'],
    },
    tokens: {
      type: [String],
    },
  },
  {
    versionKey: false,
    timestamps: true,
  },
)

// mongoose 格式驗證，存進資料夾
// this => 將要保存資料，無法用 () => {}
schema.pre('save', async function () {
  const user = this
  // 密碼欄位修改
  if (user.isModified('password')) {
    // 驗證密碼格式
    let message = ''
    if (user.password.length < 8) {
      message = '密碼最少8個字'
    } else if (user.password.length > 20) {
      message = '密碼最多20個字'
    } else if (!validator.isAscii(user.password)) {
      message = '密碼只能是英、數字、特殊符號'
    }

    // 密碼格式錯誤，拋出驗證錯誤 => 用 mongoose 一樣的驗證錯誤格式 => 方便處理
    if (message !== '') {
      const error = new Error.ValidationError()
      error.addError('password', new Error.ValidatorError({ message }))
      throw error
    }

    // 密碼格式正確，加密
    user.password = bcrypt.hashSync(user.password, 10)
  }

  if (user.isModified('tokens') && user.tokens.length > 10) {
    user.tokens.shift()
  }
})

export default model('users', schema)
