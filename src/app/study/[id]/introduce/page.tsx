import React from "react";
import style from "./introduce.module.css";
import RecruitPost from "@/models/recruit_post";
import connectDB from "@/config/db/connectDB";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  // 페이지에서 직접 모델을 조회하므로 DB 연결을 먼저 보장
  await connectDB();
  const post = await RecruitPost.findOne(
    { _id: id },
    { _id: 0, content: 1 }
  );
  if (post) {
    const result = JSON.parse(JSON.stringify(post.toObject()));

    return (
      <>
        <div className={style.container}>
          <h2>github으로 협업 연습하기</h2>
          <p dangerouslySetInnerHTML={{ __html: result.content }}></p>
        </div>
      </>
    );

  } else {
    return <div>Post not found</div>;
  }
};

export default page;
