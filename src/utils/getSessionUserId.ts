import { getServerSession } from "next-auth";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

/**
 * 현재 로그인한 사용자의 DB _id를 반환한다. 로그인하지 않았으면 null.
 *
 * 요청 본문(body)의 email을 믿으면 다른 사람 계정을 수정/탈퇴시킬 수 있고,
 * 카카오처럼 이메일을 주지 않는 로그인은 email이 비어 있으므로
 * 사용자 식별은 항상 서버 세션의 id로 한다.
 */
export async function getSessionUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions as any);
  return ((session as any)?.user?.id as string | undefined) ?? null;
}
