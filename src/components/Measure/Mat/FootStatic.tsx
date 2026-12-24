import { useEffect, useState } from "react";
import { IMatStaticPressure } from "./FootStaticContainer";
import { removeBlackBackground } from "@/utils/removeBlackBackground";
import { useTranslations } from "next-intl";

export interface FootStaticProps {
  fileName: string;
  matStatics: IMatStaticPressure;
  footStaticType?: 0 | 1 ;
}

const FootStatic = ({ 
    fileName,
    matStatics,
    footStaticType = 0,
  }: FootStaticProps) => {
    // lCase 0일 때 결과요약 Intro /  1 일 떄 frontMeasurement
  // 또는 환경변수에서 가져오기
  const t = useTranslations("Index");
  const percentText = footStaticType === 0 ? "text-sub400" : "text-white"
  const formatPressure = (value?: number) =>
    typeof value === "number" && Number.isFinite(value) ? value : 0;
  const baseUrl = process.env.NEXT_PUBLIC_FILE_URL || '';
  const imageUrl = `${baseUrl}/${fileName}`;
  const [processedImageSrc, setProcessedImageSrc] = useState<string>("");
  useEffect(() => {
    removeBlackBackground(imageUrl)
      .then((result) => {
        setProcessedImageSrc(result);
      })
      .catch(() => {
        setProcessedImageSrc("/images/measure_default.png");
      });
  }, [imageUrl]);
    return (
      <div className="relative w-full h-full">
        {processedImageSrc !== "" && processedImageSrc !== null && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={processedImageSrc}
            alt={t("alt_foot_static")}
            className="w-full h-full p-1 rounded-md border bg-accent"
            onError={(e) => {
              e.currentTarget.src = "/images/measure_default.png";
            }}
          />
        )}
        <div className="absolute top-1/2 left-[40%] w-1/5 h-[1px] bg-sub300 -translate-y-1/2" />
        <div className="absolute left-1/2 top-[40%] h-1/5 w-[1px] bg-sub300 -translate-x-1/2" />

        {/* 상단 */}
        <span className={`absolute top-1 left-1/2 -translate-x-1/2 ${percentText} text-sm font-semibold`}>
          {formatPressure(matStatics?.topPressure)}%
        </span>

        {/* 좌측 */}
        <span className={`absolute top-1/2 left-1 -translate-y-1/2 ${percentText} text-sm font-semibold`}>
          {formatPressure(matStatics?.leftPressure)}%
        </span>

        {/* 우측 */}
        <span className={`absolute top-1/2 right-1 -translate-y-1/2 ${percentText} text-sm font-semibold`}>
          {formatPressure(matStatics?.rightPressure)}%
        </span>

        {/* 하단 */}
        <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 ${percentText} text-sm font-semibold`}>
          {formatPressure(matStatics?.bottomPressure)}%
        </span>
      </div>
    );
};

export default FootStatic;