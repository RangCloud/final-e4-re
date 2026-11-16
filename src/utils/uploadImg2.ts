import { resizeImageToDataUrl } from "./uploadImg";

/** 프로필 이미지: 긴 변 256px (세션 응답에도 포함되므로 작게 유지) */
export const uploadImg2 = (file: File) => resizeImageToDataUrl(file, 256, 0.85);
