import User from "@/models/user";
import { authOptions } from "@/pages/api/auth/[...nextauth].js";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  let session = await getServerSession(authOptions);
  if (session) {
   const userName = session.user?.name;
   const data = await User.findOne({name: userName})
   return NextResponse.json(data);
  } else {
    return NextResponse.json({ session: "No session" }, {status: 401});
  }
}

// 빌드 시 정적 생성(응답 고정)을 막고 요청마다 DB를 조회하도록 강제
export const dynamic = "force-dynamic";
