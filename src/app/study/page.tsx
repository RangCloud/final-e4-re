import React from "react";
import RecruitView from "./page.view";
import { loadRecruitApi } from "@/axios/fetcher/recruit/loadRecruitApi";
import { IResponseRecruitPost } from "@/interfaces/recruit";

// 빌드 시 데이터가 고정되지 않도록 요청마다 서버에서 렌더링
export const dynamic = "force-dynamic";

const Page = async () => {
  const data: IResponseRecruitPost[] = await loadRecruitApi();
  return (
    <div>
      <RecruitView data={data} />
    </div>
  );
};

export default Page;
