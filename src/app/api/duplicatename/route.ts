import { NextResponse, NextRequest } from "next/server";
import { routeWrapperWithError } from "@/utils/routeWrapperWithError";
import User from "@/models/user";
import { getSessionUserId } from "@/utils/getSessionUserId";

/* 로그인한 사용자가 닉네임 설정(changename)을 마쳤는지 조회 */
export const GET = routeWrapperWithError(async (_req: NextRequest) => {
  const userId = await getSessionUserId();
  if (!userId) {
    return NextResponse.json({ message: "로그인이 필요합니다." }, { status: 401 });
  }

  const changename = await User.findById(userId);
  if (!changename) {
    return NextResponse.json({ message: "사용자를 찾을 수 없습니다." }, { status: 404 });
  }

  return NextResponse.json({ changename });
});

// 빌드 시 정적 생성(응답 고정)을 막고 요청마다 DB를 조회하도록 강제
export const dynamic = "force-dynamic";
