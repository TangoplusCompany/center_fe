import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useAuthStoreOptional } from "@/providers/AuthProvider";
import { deleteMeasurement } from "@/services/measure/deleteMeasurement";

/**
 * 측정 삭제 Hooks
 * @param refetch 측정 목록 조회 함수
 * @returns 측정 삭제 뮤테이션
 */
export const useDeleteMeasurement = (refetch: () => void, t : (key:string) => string) => {
  const centerSn = useAuthStoreOptional((state) => state.centerSn, 0);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ measure_sn }: { measure_sn: number }) =>
      deleteMeasurement({ measure_sn, center_sn: centerSn }),
    onSuccess: (data) => {
      console.log(data.message);
      alert(t('hook_delete_measurement'));
      queryClient.invalidateQueries({ queryKey: ["UserMeasureList"] });
      queryClient.invalidateQueries({ queryKey: ["measureList"] });
      refetch();
    },
    onError: (
      data: AxiosError<{
        data: unknown;
        message: string[];
        status: number;
        success: boolean;
      }>,
    ) => {
      alert(`Error: ${data.message}`);
      return;
    },
  });
};
