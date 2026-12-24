"use client";

import React, { useEffect, useState } from "react";
import CustomPagination from "@/components/common/Pagination";
import DataError from "@/components/Util/DataError";
import { useMeasureList } from "@/hooks/api/measure/useMeasureList";
import { IMeasureData } from "@/types/measure";
import {
  
  MeasureList,
} from "@/components/Measure/List";
import { useQueryParams } from "@/hooks/utils/useQueryParams";
import { Skeleton } from "../ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { useTranslations } from "next-intl";
import { useAuthStoreOptional } from "@/providers/AuthProvider";

const MeasureListContainer = ({
  handleTotalItems,
  searchValue,
}: {
  handleTotalItems: (totalItems: number) => void;
  searchValue: string;
}) => {
  const t = useTranslations("Index");
  const adminRole = useAuthStoreOptional((state) => state.adminRole, 0);
  const isMainAdmin = Number(adminRole) === 1;
  const { query } = useQueryParams();
  const deviceSn = query.device_sn || "0";
  const page = parseInt(query.page || "1");
  const limit = parseInt(query.limit || "20");

  const [isDeleteMode, setIsDeleteMode] = useState(false);

  const {
    data: measureResponse,
    isLoading,
    isError,
    refetch,
  } = useMeasureList<IMeasureData>({
    page,
    limit,
    deviceSn,
    search: searchValue,
  });
  useEffect(() => {
    if (measureResponse) {
      handleTotalItems(measureResponse.total);
    }
  }, [measureResponse, handleTotalItems]);

  if (isLoading) {
    return (
      <>
        <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-center w-[200px] whitespace-nowrap">{t('col_name')}</TableHead>
            <TableHead className="text-center whitespace-nowrap">{t('m_mobile')}</TableHead>
            <TableHead className="text-center whitespace-nowrap">{t('m_date')}</TableHead>
            <TableHead className="text-center whitespace-nowrap">{t('m_device')}</TableHead>
            {/* <TableHead className="text-center whitespace-nowrap">측정점수</TableHead> */}
            <TableHead className="text-right whitespace-nowrap"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((_, index) => (
            <TableRow key={index}>
              {Array.from({ length: 4 }).map((_, i) => (
                <TableCell key={i} className="p-2">
                  <Skeleton className="w-full h-[28px]" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </>
    );
  }
  if (isError) {
    return <DataError />;
  }
  if (!measureResponse || Object.keys(measureResponse).length === 0) {
    return (
      <>
        <MeasureList measurements={[]} />
        <CustomPagination total={1} page={1} last_page={1} limit={20} />
      </>
    );
  }
  return (
    <>
      <MeasureList
        measurements={measureResponse.measurements}
        isDeleteMode={isMainAdmin && isDeleteMode}
        onRefetch={refetch}
      />
      <CustomPagination
        total={measureResponse.total}
        page={measureResponse.page}
        last_page={measureResponse.last_page}
        limit={measureResponse.limit}
      />
      {/* 페이지네이션 아래 우측 하단: 삭제 모드 ON/OFF 토글 (주관리자 전용) */}
      {isMainAdmin && (
        <div className="w-full flex justify-end mt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm text-sub600 dark:text-sub300 select-none">
              {t("measure_delete_mode")}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isDeleteMode}
              aria-label={t("measure_delete_mode")}
              onClick={() => setIsDeleteMode((prev) => !prev)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
                isDeleteMode ? "bg-red-500" : "bg-sub300 dark:bg-sub600"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  isDeleteMode ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default MeasureListContainer;
