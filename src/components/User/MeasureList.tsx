import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CompareSlot } from "@/types/compare";
import { IUserMeasureListItem } from "@/types/user";
import { formatDate } from "@/utils/formatDate";
import { usePathname, useRouter } from "next/navigation";
import { viewType } from "./Detail";
import { useLocale, useTranslations } from "next-intl";
import { MeasureType } from "@/types/measure";
import { useDeleteMeasurement } from "@/hooks/api/measure/useDeleteMeasurement";
import { Trash2 } from "lucide-react";

export const getFirstAvailableMeasureType = (item?: IUserMeasureListItem): MeasureType | undefined => {
  if (!item) return undefined;

  const typeMap: [keyof IUserMeasureListItem, MeasureType][] = [
    ['has_basic', 'basic'],
    ['has_rom', 'rom'],
    ['has_bia', 'bia'],
    ['has_gait', 'gait'],
    ['has_moire', 'moire'],
  ];

  return typeMap.find(([key]) => item[key] === 1)?.[1];
};

export const CenterUserMeasureList = ({
  measures,
  setMeasureSn,
  setMeasureType,
  setCurrentTab,
  selectCompareSn,
  setCompareType,
  onRefetch,
  isDeleteMode = false,
  isMyPage,
}: {
  measures: IUserMeasureListItem[];
  setMeasureSn: (measureSn: number) => void;
  setMeasureType: (tab: MeasureType) => void;
  setCurrentTab?: (tab: viewType) => void;
  selectCompareSn?: (sn: number, slot: CompareSlot) => void;
  setCompareType: (ct: MeasureType) => void;
  onRefetch: () => void;
  isDeleteMode?: boolean;
  isMyPage: boolean;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("Index");
  const locale = useLocale();

  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [pendingCompare, setPendingCompare] = useState<{ sn: number; type: MeasureType } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<IUserMeasureListItem | null>(null);
  
  const getMeasureTypeText = (measureItem: IUserMeasureListItem): string => {
    const labels: string[] = [];
    if (measureItem.has_basic === 1) labels.push(t('m_basic'));
    if (measureItem.has_rom === 1) labels.push(t('m_rom'));
    if (measureItem.has_bia === 1) labels.push(t('m_bia'));
    if (measureItem.has_gait === 1) labels.push(t('m_gait'));
    if (measureItem.has_moire === 1) labels.push(t('m_moire'));
    return labels.length > 0 ? labels.join("/") : "";
  };

  const executeCompare = (targetSn: number, targetType: MeasureType) => {
    selectCompareSn?.(targetSn, 0);
    setCompareType(targetType);
  };

  const handleCompareClick = (e: React.MouseEvent, targetSn: number, targetType: MeasureType) => {
    e.stopPropagation();

    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setPendingCompare({ sn: targetSn, type: targetType });
      setIsNoticeOpen(true);
    } else {
      executeCompare(targetSn, targetType);
    }
  };

  const deleteMeasurementMutation = useDeleteMeasurement(
    () => {
      onRefetch?.();
    },
    t
  )

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteMeasurementMutation.mutate(
      { measure_sn : deleteTarget.measure_sn },
      {
        onSuccess: () => {
          setDeleteTarget(null);
        }
      }
    )
  }

  return (
    <div className="w-full table table-fixed min-w-0">
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/6 text-center text-xs sm:text-sm whitespace-nowrap">{t('m_history_col_date')}</TableHead>
              <TableHead className="w-1/6 text-center text-xs sm:text-sm whitespace-nowrap">{t('m_history_col_location')}</TableHead>
              <TableHead className="w-1/6 text-center text-xs sm:text-sm whitespace-nowrap">{t('m_history_col_device')}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {measures.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-16 text-center text-sm sm:text-base text-sub600 dark:text-sub300"
                >
                  {t("measure_empty_list")}
                </TableCell>
              </TableRow>
            ) : (
              measures.map((measure) => {
              const sn = measure.measure_sn;
              const measureTypeText = getMeasureTypeText(measure);
              const isWrongMeasure = measure?.isWrongMeasure === 1;
              const isError = !measureTypeText;
              const firstType = getFirstAvailableMeasureType(measure);

              const handleRowClick = () => {
                if (isError || !setMeasureSn) return;

                setMeasureSn(sn);

                let targetType: MeasureType = "basic";
                if (measure.has_basic === 1) {
                  targetType = "basic";
                } else if (measure.has_rom === 1) {
                  targetType = "rom";
                } else if (measure.has_bia === 1) {
                  targetType = "bia";
                } else if (measure.has_gait === 1) {
                  targetType = "gait";
                } else if (measure.has_moire === 1) {
                  targetType = "moire";
                }
                setMeasureType(targetType);

                const currentParams = new URLSearchParams(window.location.search);
                currentParams.set("subTab", "latest");

                if (setCurrentTab) setCurrentTab("latest");
                if (isMyPage) {
                  router.push(`${pathname}?${currentParams.toString()}`);
                } else {
                  router.push(`?${currentParams.toString()}`);
                }
              };

              return (
                <TableRow
                  key={sn}
                  onClick={isError ? undefined : handleRowClick}
                  className={
                    isError
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer hover:bg-sub100"
                  }
                >
                  <TableCell className="text-center text-xs sm:text-sm whitespace-nowrap">
                    {formatDate(measure.measure_date, locale)}
                  </TableCell>
                  <TableCell className="text-center font-medium text-xs sm:text-sm whitespace-nowrap">
                    {measure.center_name ?? "-"}
                  </TableCell>
                  <TableCell className="text-center text-xs sm:text-sm whitespace-nowrap">
                    {measure.device_name}
                  </TableCell>
                  <TableCell className="text-center">
                    {isError ? (
                      <div className="w-fit px-2 text-xs sm:text-sm text-center whitespace-nowrap text-danger bg-danger/30 border border-red-400 rounded-full mx-auto">
                        {t("measure_error")}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        <div className="w-fit px-2 text-xs sm:text-sm text-center whitespace-nowrap text-mainBlue-600 dark:text-white bg-mainBlue-100 dark:bg-mainBlue-600 border border-mainBlue-600 rounded-full">
                          {measureTypeText}
                        </div>
                        {isWrongMeasure && (
                          <span className="text-[11px] sm:text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 px-1.5 py-0.5 rounded whitespace-nowrap">
                            ({t('measure_fail_result')})
                          </span>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="flex items-center justify-end gap-2 sm:gap-4 whitespace-nowrap mr-4">
                    {!isError && firstType && (
                      <button
                        type="button"
                        onClick={(e) => handleCompareClick(e, sn, firstType)}
                        className="flex items-center gap-1 sm:gap-2 justify-center cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/icons/ic_compare.svg"
                          alt={t("btn_compare_action")}
                          className="w-4 h-4 sm:w-5 sm:h-5"
                        />
                        <span className="text-xs sm:text-sm">{t("m_history_compare")}</span>
                      </button>
                    )}
                    {!isMyPage && isDeleteMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(measure);
                        }}
                        className="flex items-center gap-1 justify-center cursor-pointer text-red-500 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="text-xs sm:text-sm font-medium">
                          {t("measure_delete_btn")}
                        </span>
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              );
            }))}
          </TableBody>
        </Table>
      </div>

      {/* 모바일 화면 최적화 안내 팝업 */}
      <Dialog open={isNoticeOpen} onOpenChange={setIsNoticeOpen}>
        <DialogContent className="max-w-[320px] rounded-2xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">{t("mobile_view_notice_title")}</DialogTitle>
            <DialogDescription className="text-sm text-gray-500 pt-2">
              {t("mobile_view_notice_desc")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-row gap-2 mt-4 justify-end">
            <Button variant="outline" size="sm" onClick={() => setIsNoticeOpen(false)}>
              {t("btn_cancel")}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (pendingCompare) {
                  executeCompare(pendingCompare.sn, pendingCompare.type);
                }
                setIsNoticeOpen(false);
              }}
            >
              {t("btn_confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !deleteMeasurementMutation.isPending) {
            setDeleteTarget(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[360px]">
          <DialogHeader>
            <DialogTitle>{t("measure_delete_title")}</DialogTitle>
            <DialogDescription className="pt-2">
              {t("measure_delete_confirm")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteMeasurementMutation.isPending}
            >
              {t("btn_cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMeasurementMutation.isPending}
            >
              {deleteMeasurementMutation.isPending
                ? t("measure_deleting")
                : t("measure_delete_btn")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CenterUserMeasureList;