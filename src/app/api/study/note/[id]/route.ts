import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import StudyNote from "@/models/study_note";
import Member from "@/models/member";
import { routeWrapperWithError } from "@/utils/routeWrapperWithError";
import { getSessionUserId } from "@/utils/getSessionUserId";

/**
 * 학습노트 API — 경로의 [id]는 항상 스터디(모집글) id다.
 *
 * GET  /api/study/note/{studyId}?week=3&member={userId}  멤버 한 명의 해당 주차 노트
 * POST /api/study/note/{studyId}  { week, contents }      내 노트 저장(있으면 덮어쓰기)
 *
 * 두 요청 모두 로그인한 사용자가 그 스터디의 멤버(팀장 포함)일 때만 허용한다.
 * 사용자는 요청 본문이 아니라 서버 세션의 id로만 식별한다.
 */

const MAX_WEEK = 52;

/** "3", 3, "3주차"를 모두 "3주차"로 맞춘다. 숫자가 아니거나 범위 밖이면 null. */
function normalizeWeek(raw: unknown): string | null {
  const match = String(raw ?? "").match(/^\s*(\d{1,2})\s*(주차)?\s*$/);
  if (!match) return null;
  const n = Number(match[1]);
  if (n < 1 || n > MAX_WEEK) return null;
  return `${n}주차`;
}

/** 로그인 사용자가 이 스터디의 멤버인지. 팀장도 Member에 rel: "leader"로 들어 있다. */
async function isStudyMember(studyId: string, userId: string): Promise<boolean> {
  return (await Member.exists({ studyId, member: userId })) !== null;
}

/** 로그인·스터디 id·멤버 여부를 확인하고, 통과하면 사용자 id를 돌려준다. */
async function authorize(
  studyId: string
): Promise<{ userId: string } | { error: NextResponse }> {
  const userId = await getSessionUserId();
  if (!userId) {
    return { error: NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 }) };
  }
  if (!isValidObjectId(studyId)) {
    return { error: NextResponse.json({ error: "잘못된 스터디입니다." }, { status: 400 }) };
  }
  if (!(await isStudyMember(studyId, userId))) {
    return { error: NextResponse.json({ error: "스터디 멤버만 볼 수 있습니다." }, { status: 403 }) };
  }
  return { userId };
}

export const GET = routeWrapperWithError(
  async (req: NextRequest, { params }: { params: { id: string } }) => {
    const studyId = params.id;
    const auth = await authorize(studyId);
    if ("error" in auth) return auth.error;

    const { searchParams } = new URL(req.url);
    const week = normalizeWeek(searchParams.get("week"));
    const memberId = searchParams.get("member");
    if (!week || !memberId || !isValidObjectId(memberId)) {
      return NextResponse.json({ error: "주차와 멤버를 확인해 주세요." }, { status: 400 });
    }

    // 예전 데이터는 주차가 "3"처럼 숫자만 저장된 경우가 있어 두 형식을 모두 찾는다.
    // 예전에 중복 저장된 문서가 남아 있을 수 있어 가장 최근 것을 고른다.
    const studyNote = await StudyNote.findOne({
      studyId,
      author: memberId,
      week: { $in: [week, week.replace("주차", "")] },
    }).sort({ _id: -1 });

    if (!studyNote) {
      return NextResponse.json({ error: "해당 노트 내용 없음" }, { status: 404 });
    }
    return NextResponse.json({
      memberId: studyNote.author,
      contents: studyNote.contents,
      week: studyNote.week,
    });
  }
);

export const POST = routeWrapperWithError(
  async (req: NextRequest, { params }: { params: { id: string } }) => {
    const studyId = params.id;
    const auth = await authorize(studyId);
    if ("error" in auth) return auth.error;

    const body = await req.json().catch(() => null);
    const week = normalizeWeek(body?.week);
    const contents = body?.contents;
    if (!week || typeof contents !== "string" || contents.trim() === "") {
      return NextResponse.json({ error: "주차와 노트 내용을 확인해 주세요." }, { status: 400 });
    }

    // 같은 주차를 다시 저장하면 새 문서를 만들지 않고 기존 노트를 덮어쓴다.
    const note = await StudyNote.findOneAndUpdate(
      { studyId, author: auth.userId, week },
      { $set: { contents } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    return NextResponse.json({ success: true, note });
  }
);
