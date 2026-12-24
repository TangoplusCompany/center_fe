import { customAxios } from "@/lib/axios";
import { IResponseDefault } from "@/types/default";

/**
 * 센터 측정 목록 조회 API
 * @param center_sn 센터 번호
 * @param page 페이지
 * @param limit 페이지 당 아이템 수
 * @param deviceSn 기기 번호
 * @param search 검색어
 * @returns 센터 측정 목록 조회 응답
 */
export const deleteMeasurement = async ({
  center_sn,
  measure_sn,
}: {
  center_sn: number;
  measure_sn: number;
}) => {
  
  const response  = await customAxios.delete<IResponseDefault>(
    `/measurement/${measure_sn}/centers/${center_sn}`
  );
  return response.data;
};
