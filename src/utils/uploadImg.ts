/**
 * 외부 이미지 서버(Cloudinary 등) 없이 브라우저에서 이미지를 줄인 뒤
 * base64 data URL 문자열로 변환한다. 이 문자열을 그대로 MongoDB에 저장한다.
 *
 * - 큰 사진을 그대로 저장하면 DB 문서(최대 16MB)와 Vercel 요청 크기(최대 4.5MB) 제한에 걸리므로
 *   긴 변을 maxSize 픽셀 이하로 줄이고 JPEG로 압축한다.
 * - 반환 형태 { url, secure_url } 는 기존 Cloudinary 응답과 맞춰 호출부 수정을 최소화했다.
 */
export interface IUploadedImage {
  url: string;
  secure_url: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 원본 10MB 초과는 거부

const loadImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("이미지를 읽을 수 없습니다."));
    };
    img.src = objectUrl;
  });

export const resizeImageToDataUrl = async (
  file: File,
  maxSize: number,
  quality = 0.8
): Promise<IUploadedImage | undefined> => {
  try {
    if (!file.type.startsWith("image/")) {
      throw new Error("이미지 파일만 업로드할 수 있습니다.");
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new Error("10MB 이하의 이미지만 업로드할 수 있습니다.");
    }

    const img = await loadImage(file);
    const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
    const width = Math.round(img.width * scale);
    const height = Math.round(img.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("이미지 변환에 실패했습니다.");

    // 투명 배경(PNG)이 JPEG 변환 시 검게 나오지 않도록 흰색으로 채움
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    return { url: dataUrl, secure_url: dataUrl };
  } catch (error: any) {
    console.error("이미지 변환 실패.", error);
    window.alert(error?.message ?? "이미지 업로드에 실패했습니다.");
  }
};

/** 에디터 본문 이미지: 긴 변 1200px */
export const uploadImg = (file: File) => resizeImageToDataUrl(file, 1200);
