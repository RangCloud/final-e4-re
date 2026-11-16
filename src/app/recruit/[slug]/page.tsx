import { loadRecruitOneByIdApi } from "@/axios/fetcher/recruit/loadRecruitOneApi";
import StudyPageView from "./page.view";
import { IResponseRecruitPost } from "@/interfaces/recruit";
import { loadRecruitLikeApi } from "@/axios/fetcher/recruitLikes";
import { loadMemberApi } from "@/axios/fetcher/recruit/loadMemberApi";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data: IResponseRecruitPost = await loadRecruitOneByIdApi(slug);
  const likesData = await loadRecruitLikeApi(slug);
  const memebers = await loadMemberApi(slug);
  return (
    <div>
      <StudyPageView data={data} likesData={likesData} members={memebers}/>
    </div>
  );
}
