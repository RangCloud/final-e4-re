import mongoose from "mongoose";
import { NextResponse, NextRequest } from "next/server";
import User from "@/models/user";
import { routeWrapperWithError } from "@/utils/routeWrapperWithError";
import { getSessionUserId } from "@/utils/getSessionUserId";

/* 회원 탈퇴: 반드시 로그인한 본인만 탈퇴 가능 (요청 본문의 email은 사용하지 않음) */
export const DELETE = routeWrapperWithError(async (_req: NextRequest) => {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  const user = await User.findByIdAndDelete(userId);
  if (!user) {
    return NextResponse.json({ message: "사용자를 찾을 수 없습니다." }, { status: 404 });
  }

  // NextAuth가 만든 소셜 계정 연결/세션 정보도 함께 삭제해야
  // 같은 소셜 계정으로 다시 가입할 때 꼬이지 않는다.
  const db = mongoose.connection.db;
  const objectId = new mongoose.Types.ObjectId(userId);
  await db?.collection("accounts").deleteMany({ userId: objectId });
  await db?.collection("sessions").deleteMany({ userId: objectId });

  return NextResponse.json(user);
});
