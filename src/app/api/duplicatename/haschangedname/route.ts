import { NextResponse, NextRequest } from "next/server";
import User from "@/models/user";
import { routeWrapperWithError } from "@/utils/routeWrapperWithError";
import { getSessionUserId } from "@/utils/getSessionUserId";

/* 첫 로그인(/hello): 닉네임 / 프로필 이미지 설정 후 changename = true */
export const POST = routeWrapperWithError(async (req: NextRequest) => {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  const formData = await req.formData();
  const data = JSON.parse(formData.get("data") as string);
  const name: string = data.name;
  // 새 이미지를 고르지 않았으면 imgSrc가 ""이므로 url이 없음 → 기존 프로필 사진 유지
  const url: string | undefined = data.imgSrc?.url;

  // name이 중복되지 않는지 확인
  const existingUser = await User.findOne({ name, _id: { $ne: userId } });
  if (existingUser) {
    return NextResponse.json(
      { message: "This name is already taken" },
      { status: 409 }
    );
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { name, ...(url && { image: url }), changename: true },
    { new: true } // 업데이트된 문서를 반환
  );
  if (!user) {
    return NextResponse.json({ message: "사용자를 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json(user);
});
