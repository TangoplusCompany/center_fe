import { customAxios } from "@/lib/axios";
import axios from "axios";

/**
 * 센터 측정 목록 조회 API
 * @param center_sn 센터 번호
 * @param page 페이지
 * @param limit 페이지 당 아이템 수
 * @param deviceSn 기기 번호
 * @param search 검색어
 * @returns 센터 측정 목록 조회 응답
 */
export const getMeasureList = async ({
  center_sn,
  page,
  limit,
  deviceSn,
  search,
}: {
  center_sn: number;
  page?: number;
  limit?: number;
  deviceSn?: string;
  search?: string;
}) => {
  const params: Record<string, string | number> = {
    page: page || 1,
    limit: limit || 20,
  };
  if (search?.trim() && search !== "") {
    params.search = search;
  }
  if (deviceSn?.trim() && deviceSn !== "0") {
    params.device_sn = deviceSn;
  }
  try {
    const { data } = await customAxios.get(`/measurement/centers/${center_sn}`, {
      params,
    });
    return data;
  } catch (error) {
    // 측정 기록이 없을 때 서버가 403을 반환하는 경우 빈 리스트로 처리
    if (axios.isAxiosError(error) && error.response?.status === 403) {
      return {
        status: 200,
        success: true,
        message: [],
        data: {
          measurements: [],
          total: 0,
          page: page || 1,
          last_page: 1,
          limit: limit || 20,
        },
      };
    }
    throw error;
  }
};
