import connectDB from "@/config/db/connectDB";
import { NextRequest, NextResponse } from "next/server";

/**
 * @name routeWrapperWithError
 * @author 이동현
 * @desc 에러 처리 포함한 route 래퍼함수
 *       Next.js 15+ 에서 route handler의 params가 Promise로 바뀌었으므로
 *       여기서 await 해서 기존 핸들러에는 { params } 객체를 그대로 넘겨준다.
 * @param fn(cb)
 */
export function routeWrapperWithError(fn: any) {
  return async (
    req: NextRequest,
    ctx: { params?: Promise<Record<string, string | string[]>> }
  ) => {
    await connectDB();
    const params = ctx?.params ? await ctx.params : {};
    return await fn(req, { params }).catch((error: any) => {
      console.log({ errorCode: error.code === 11000 });
      if (error.code === 11000) {
        return NextResponse.json(
          { message: "값이 중복되었습니다." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { message: error?.message ?? String(error) },
        { status: 500 }
      );
    });
  };
}
