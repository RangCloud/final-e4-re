"use client";
import React, { useState, useEffect, useRef } from "react";
import style from "./note.module.css";
import MyEditorComponent from "./page.write";
import Button from "@/components/common/Button";
import { useParams } from "next/navigation";
import StudyNoteItem from "./study.note.item";

/**
 * @name note
 * @author 문태랑
 * @prop name
 * @desc 공부 노트 페이지
 * @returns number
 */

const Page = ({ contents }: any) => {
  const [selectWeek, setSelectWeek] = useState<string>("1"); // 현재 선택된 주차 상태
  const [onEditor, setOnEditor] = useState(false); // 에디터 나오는 상태
  const [weekCount, setWeekCount] = useState(5); // 주차의 수를 상태로 관리
  const [studyMembers, setStudyMembers] = useState<string[]>([]); // 공부 노트 나오게 하는 멤버
  const { id } = useParams<{ id: string }>() || {};
  const [editorContent, setEditorContent] = useState(""); // 에디터에서 작성한 내용
  const [data, setData] = useState<any>();
  const [memberNoteContents, setMemberNoteContents] = useState(""); // 멤버 노트 데이터 저장 상태
  const [selectedMemberNote, setSelectedMemberNote] = useState<string | null>(
    null
  ); // 멤버 노트 나왔다 안나왔다
  useEffect(() => {
    if (selectedMemberNote) {
      memberNotes(selectedMemberNote);
    }
  }, [selectWeek, selectedMemberNote]);

  const onWeekChange = (event: any) => {
    const weekNumber = event.target.value.match(/\d+/)[0]; // "4주차"에서 숫자를 추출
    setSelectWeek(weekNumber);
    setOnEditor(false);
  };
  const onWriteButtonClick = () => {
    setOnEditor(true);
  };

  // 내 노트 저장 — 작성자는 서버가 세션으로 정하므로 주차와 내용만 보낸다
  const onSaveButtonClick = async () => {
    try {
      const response = await fetch(`/api/study/note/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          week: selectWeek,
          contents: editorContent,
        }),
      });
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({ error: null }));
        alert(error ?? "노트를 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        return; // 실패하면 에디터를 열어 둔 채로 두어 작성한 내용이 사라지지 않게 한다
      }
      setOnEditor(false);
    } catch (error) {
      console.error("노트 저장 중 에러", error);
      alert("노트를 저장하지 못했습니다. 네트워크 상태를 확인해 주세요.");
    }
  };

  const onSaveEditorContent = (content: string) => {
    setEditorContent(content);
  };

  const onSelectMemberNote = async (memberId: string) => {
    setSelectedMemberNote(memberId);
    setOnEditor(false); // 멤버 노트를 선택하면 에디터 닫음
    await memberNotes(memberId); // 선택된 멤버의 노트 내용을 가져옵니다.
  };

  const onListButtonClick = () => {
    setSelectedMemberNote(null); // 목록으로 버튼을 클릭하면 선택된 멤버를 초기화합니다.
  };

  // 멤버 노트 데이터 받아옴
  const memberNotes = async (memberId: string) => {
    try {
      const params = new URLSearchParams({ week: selectWeek, member: memberId });
      const result = await fetch(`/api/study/note/${id}?${params}`);
      if (!result.ok) {
        // 404(아직 안 씀)·403(멤버 아님)이면 빈 노트로 보여 준다
        setMemberNoteContents("");
        return;
      }
      const data = await result.json();
      setMemberNoteContents(data.contents ?? "");
    } catch (error) {
      console.error("멤버 노트를 가져오는 중 에러 발생", error);
    }
  };

  useEffect(() => {
    const fetchStudyMembers = async () => {
      try {
        const result = await fetch(`/api/study/studyinfo/${id}`);
        const data = await result.json();

        if (data && data.weekCount) {
          setWeekCount(data.weekCount);
        }

        if (data && data.studyMembers) {
          setStudyMembers(data.studyMembers);
        }

        if (data && data.weekGoal) {
          setWeekCount(data.weekGoal.length);
          // 선택 상자의 값은 "1", "2"… 숫자 문자열이라 같은 형식으로 맞춘다("5주차"면 어떤 항목과도 맞지 않음)
          setSelectWeek(String(data.weekGoal.length));
        }

        setData(data);
      } catch (error) {
        console.error("스터디 멤버 정보를 가져오는 중 에러 발생", error);
      }
    };

    fetchStudyMembers();
  }, [id]);

  return (
    <div className={style.note_container}>
      <div className={style.note_header}>
        <div className={style.week_write_container}>
          <label>
            <select
              className={style.week_menu}
              value={selectWeek}
              onChange={onWeekChange}
            >
              {Array.from({ length: weekCount }, (_, i) => i + 1).map(
                (week) => (
                  <option key={week} value={week}>
                    {week}주차
                  </option>
                )
              )}
            </select>
          </label>
        </div>
        <div>
          {onEditor ? (
            <button
            onClick={onSaveButtonClick}
            className={style.save_btn}>
            노트 저장</button>
          ) : selectedMemberNote !== null ? (
            // 멤버 노트를 클릭했을 때 표시되는 상태
            <>
              <button
              onClick={onListButtonClick}
              className={style.edit_btn}>
              목록으로</button>
              {/* <Button
                text="목록으로"
                className={style.write_btn}
                onClick={onListButtonClick}
              /> */}
            </>
          ) : (
            <>
              <button
              onClick={onWriteButtonClick}
              className={style.edit_btn}>
              노트 작성</button>
            </>
          )}
        </div>
      </div>
      <div className={style.view_note}>
        {onEditor ? (
          <MyEditorComponent onSave={onSaveEditorContent} />
        ) : selectedMemberNote === null ? (
          <div className={style.member_note}>
            {studyMembers.map((studyMember: any, index: number) => (
              <StudyNoteItem
                key={studyMember.id}
                studyMember={studyMember}
                onSelectMemberNote={onSelectMemberNote}
                selectWeek={selectWeek}
                memberNoteContents={
                  selectedMemberNote === studyMember.id
                    ? memberNoteContents
                    : null
                } // 선택된 멤버의 노트 내용을 전달합니다.
              />
            ))}
          </div>
        ) : (
          // 선택된 멤버의 공부노트를 표시하는 상태
          <div className={style.member_note}>
            <StudyNoteItem
              studyMember={studyMembers.find(
                (member: any) => member.member._id === selectedMemberNote
              )}
              onSelectMemberNote={onSelectMemberNote}
              selectWeek={selectWeek}
              memberNoteContents={memberNoteContents}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Page;
