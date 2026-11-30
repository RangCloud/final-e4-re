import mongoose, { Schema, Types } from "mongoose";

/**
 * 학습노트 — 스터디(studyId)마다, 멤버(author)마다, 주차(week)마다 노트 하나.
 * week는 "1주차" 형식으로 저장한다(API의 normalizeWeek가 맞춘다).
 */
interface IStudyNoteEntity {
  author: Types.ObjectId;
  studyId: Types.ObjectId;
  week: string;
  contents: string;
}

const StudyNoteSchema = new Schema<IStudyNoteEntity>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studyId: {
      type: Schema.Types.ObjectId,
      ref: "RecruitPost",
      required: true,
    },
    week: {
      type: String,
      required: true,
      default: "1주차",
    },
    contents: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// 같은 스터디 · 같은 멤버 · 같은 주차의 노트는 하나만 존재한다.
// 저장 API가 upsert로 덮어쓰고, 이 인덱스가 동시 요청에서도 중복 문서를 막는다.
StudyNoteSchema.index({ studyId: 1, author: 1, week: 1 }, { unique: true });

const StudyNote =
  mongoose.models.StudyNote ||
  mongoose.model<IStudyNoteEntity>("StudyNote", StudyNoteSchema);
export default StudyNote;
