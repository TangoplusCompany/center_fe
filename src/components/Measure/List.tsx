"use client";

import { IMeasureList } from "@/types/measure";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, Trash2 } from "lucide-react";
import { phoneFiltering, phoneHyphen } from "@/utils/regexFiltering";
import { formatDate } from "@/utils/formatDate";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { actionMeasureEncrypt } from "@/app/actions/getCrypto";
import { useLocale, useTranslations } from "next-intl";
import { useDeleteMeasurement } from "@/hooks/api/measure/useDeleteMeasurement";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const MeasureDummyList = ({ limit }: { limit: number }) => {
  const t = useTranslations("Index");
  return (
    <div className="w-full table table-fixed min-w-0">
      <div className="w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-center w-[100px] whitespace-nowrap">{t("th_name")}</TableHead>
            <TableHead className="text-center whitespace-nowrap">{t("th_phone")}</TableHead>
            <TableHead className="text-center whitespace-nowrap">{t("th_measure_date")}</TableHead>
            <TableHead className="text-center whitespace-nowrap">{t("th_device")}</TableHead>
            <TableHead className="text-center whitespace-nowrap"></TableHead>
            <TableHead className="text-right whitespace-nowrap"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: limit }).map((_, index) => (
            <TableRow key={index}>
              <TableCell className="text-center font-medium whitespace-nowrap">
                <p></p>
              </TableCell>
              <TableCell className="text-center whitespace-nowrap">
                <p></p>
              </TableCell>
              <TableCell className="text-center whitespace-nowrap">
                <p></p>
              </TableCell>
              <TableCell className="text-center whitespace-nowrap">
                <p></p>
              </TableCell>
              <TableCell className="text-center whitespace-nowrap">
                <p></p>
              </TableCell>
              <TableCell className="text-right whitespace-nowrap">
                <div className="flex items-center gap-2 justify-end cursor-pointer">
                  <FileText className="w-4 h-4" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    </div>
    
  );
};

export const MeasureList = ({
  measurements,
  isDeleteMode = false,
  onRefetch,
}: {
  measurements: IMeasureList[];
  isDeleteMode?: boolean;
  onRefetch?: () => void;
}) => {
  const [list, setList] = useState<IMeasureList[]>(measurements);
  const [deleteTarget, setDeleteTarget] = useState<IMeasureList | null>(null);
  const t = useTranslations("Index");
  const locale = useLocale();
  const router = useRouter();

  const deleteMeasurementMutation = useDeleteMeasurement(
    () => {
      onRefetch?.();
    },
    t
  );

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteMeasurementMutation.mutate(
      { measure_sn: deleteTarget.measure_sn },
      {
        onSuccess: () => {
          setDeleteTarget(null);
        },
      }
    );
  };

  useEffect(() => {
    setList(measurements);
  }, [measurements]);

  const handleNavigate = async (
    measure_sn: number,
    user_sn: number,
    uuid: string,
    mobile: string,
    has_basic: 0 | 1,
    has_rom: 0 | 1,
    has_bia: 0 | 1,
    has_gait: 0 | 1,
    has_moire: 0 | 1
  ) => {
    const encrypted = await actionMeasureEncrypt({
      measure_sn,
      user_sn,
      uuid,
      mobile,
    });
    if (has_basic === 1) {
      router.push(`/measure/basic?data=${encrypted}`);
    } else if (has_rom === 1) {
      router.push(`/measure/rom?data=${encrypted}`);
    } else if (has_bia === 1) {
      router.push(`/measure/bia?data=${encrypted}`);
    } else if (has_gait === 1) {
      router.push(`/measure/gait?data=${encrypted}`);
    } else if (has_moire === 1) {
      router.push(`/measure/moire?data=${encrypted}`);
    }
  };

  const getMeasureTypeText = (measureItem: IMeasureList): string => {
    const labels: string[] = [];
    const hasBasic = measureItem.has_basic === 1;
    const hasRom = measureItem.has_rom === 1;
    const hasBia = measureItem.has_bia === 1;
    const hasGait = measureItem.has_gait === 1;
    const hasMoire = measureItem.has_moire === 1;
    if (hasBasic) labels.push(t("m_basic").replaceAll("Test", "").trim());
    if (hasRom) labels.push(t("m_rom"));
    if (hasBia) labels.push(t("m_bia_test"));
    if (hasGait) labels.push(t("m_gait_test"));
    if (hasMoire) labels.push(t("m_moire_test"));

    return labels.length > 0 ? labels.join("/") : "";
  };

  return (
    <div className="w-full table table-fixed min-w-0">
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[10%] text-center whitespace-nowrap">{t("col_name")}</TableHead>
              <TableHead className="w-[18%] text-center whitespace-nowrap">{t("m_mobile")}</TableHead>
              <TableHead className="w-[18%] text-center whitespace-nowrap">{t("m_date")}</TableHead>
              <TableHead className="w-[18%] text-center whitespace-nowrap">{t("m_device")}</TableHead>
              <TableHead className="w-[18%] text-center whitespace-nowrap"></TableHead>
              <TableHead className="w-[18%] text-right whitespace-nowrap"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-16 text-center text-sm sm:text-base text-sub600 dark:text-sub300"
                >
                  {t("measure_empty_list")}
                </TableCell>
              </TableRow>
            ) : (
              list.map((measurement, index) => {

              return (
                <TableRow
                  key={measurement.user_uuid + `-${index}`}
                  onClick={() =>
                    handleNavigate(
                      measurement.measure_sn,
                      measurement.user_sn,
                      measurement.user_uuid,
                      measurement.mobile,
                      measurement.has_basic,
                      measurement.has_rom,
                      measurement.has_bia,
                      measurement.has_gait,
                      measurement.has_moire
                    )
                  }
                  className="cursor-pointer hover:bg-sub100"
                >
                  <TableCell className="text-center font-medium whitespace-nowrap">
                    {measurement.user_name ?? ""}
                  </TableCell>
                  <TableCell className="text-center whitespace-nowrap">
                    {phoneFiltering(phoneHyphen(measurement.mobile))}
                  </TableCell>
                  <TableCell className="text-center whitespace-nowrap">
                    {formatDate(measurement.measure_date, locale)}
                  </TableCell>
                  <TableCell className="text-center whitespace-nowrap">
                    {measurement.device_name}
                  </TableCell>

                  <TableCell className="text-center">
                    <div className="w-fit px-2 text-xs sm:text-sm text-center whitespace-nowrap text-mainBlue-600 dark:text-white bg-mainBlue-100 dark:bg-mainBlue-600 border border-mainBlue-600 rounded-full mx-auto">
                      {getMeasureTypeText(measurement)}
                    </div>
                  </TableCell>

                  {/* 끄트머리 영역: 상세보기 버튼 + (삭제 모드 ON 시) 삭제하기 버튼 */}
                  <TableCell className="text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNavigate(
                            measurement.measure_sn,
                            measurement.user_sn,
                            measurement.user_uuid,
                            measurement.mobile,
                            measurement.has_basic,
                            measurement.has_rom,
                            measurement.has_bia,
                            measurement.has_gait,
                            measurement.has_moire
                          );
                        }}
                        className="flex items-center gap-1.5 justify-end cursor-pointer text-sub800 hover:text-sub800/90 transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        <span className="text-xs sm:text-sm">{t("user_col_detail")}</span>
                      </button>

                      {isDeleteMode && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(measurement);
                          }}
                          className="flex items-center gap-1 justify-end cursor-pointer text-red-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="text-xs sm:text-sm font-medium">
                            {t("measure_delete_btn")}
                          </span>
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            }))}
          </TableBody>
        </Table>
      </div>

      {/* 측정 삭제 확인 다이얼로그 */}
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