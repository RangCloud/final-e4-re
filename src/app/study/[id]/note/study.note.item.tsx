import React from "react";
import style from "./note.module.css";

// 노트 내용은 부모(page.view.tsx)가 불러와 memberNoteContents로 내려준다.
// 예전에 여기 있던 조회 코드는 부모가 넘기지 않는 prop(selectedMemberNote 등)에 기대어 실행되지 않았고,
// 옛 API 주소 형식(/api/study/note/{멤버id})을 써서 지웠다.
const StudyNoteItem = (props: any) => {
  const { studyMember, onSelectMemberNote, selectedMemberNote, memberNoteContents } = props;

  const handleClick = () => {
    onSelectMemberNote(studyMember?.member?._id);
  };

  return (
    <div onClick={handleClick}>
      <p className={style.member_list}>
        <span className={style.name_color}>
          {studyMember?.member?.name}
        </span>
          의 공부 노트
      </p>
      {studyMember?.member?._id === selectedMemberNote && (
        <div>
          <div dangerouslySetInnerHTML={{ __html: memberNoteContents }} />
        </div>
      )}
      <div dangerouslySetInnerHTML={{ __html: memberNoteContents }} />
    </div>
  );
};

export default StudyNoteItem;
