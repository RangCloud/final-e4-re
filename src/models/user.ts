import mongoose, { Schema } from "mongoose";
interface IUser {
  name: string;
  email: string;
  emailVerified: boolean;
  image: string;
  changename: boolean;
}
const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      require: true,
    },
    email: {
      type: String,
    },
    emailVerified: {
      type: Boolean,
    },
    image: {
      //신고받은 상태 신고됨: true
      type: String,
    },
    changename: {
      type: Boolean,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);
// 이메일은 있을 때만 중복 불가.
// 카카오처럼 이메일을 주지 않는 로그인은 email이 null로 저장되는데,
// 일반 unique 인덱스면 두 번째 이메일 없는 사용자부터 가입이 실패한다.
UserSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: "string" } } }
);

const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
export default User;
