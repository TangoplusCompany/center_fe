"use client";

import React from "react";
import { CenterUserMeasureList } from "@/components/User/MeasureList";
import CenterUserMeasureListSkeleton from "@/components/User/MeasureListSkeleton";
import { CompareSlot } from "@/types/compare";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import CustomPagination from "../common/Pagination";
import { viewType } from "./Detail";
import { IUserMeasureList } from "@/types/user";
import { useTranslations } from "next-intl";
import { MeasureType } from "@/types/measure";
import { useAuthStoreOptional } from "@/providers/AuthProvider";

const CenterUserMeasureListContainer = ({ 
  userMeasureList,
  handleSortChange,
  sort,
  setMeasureSn,
  setMeasureType,
  setCompareType,
  setCurrentTab,
  selectCompareSn, 
  onRefetch,
  isDeleteMode,
  setIsDeleteMode,
  isMyPage = false,
  isListLoading,
}: { 
  userMeasureList : IUserMeasureList,
  handleSortChange: (value : string) => void;
  sort: string;
  setMeasureSn: (measureSn: number) => void;
  setMeasureType: (mt: MeasureType) => void;
  setCompareType: (ct: MeasureType) => void;
  setCurrentTab ?: (tab : viewType) => void;
  selectCompareSn: (sn: number, slot: CompareSlot) => void;
  onRefetch: () => void;
  isDeleteMode: boolean;
  setIsDeleteMode: React.Dispatch<React.SetStateAction<boolean>>;
  isMyPage: boolean;
  isListLoading: boolean;
}) => {
  const t = useTranslations("Index");
  const adminRole = useAuthStoreOptional((state) => state.adminRole, 0);
  const isMainAdmin = !isMyPage && Number(adminRole) === 1;
  return (
    <>
      {/* ✅ 삭제 버튼 영역 (항상 공간 확보) */}
      <div className="flex items-center justify-end mb-2 w-full">

        <div className="flex flex-col sm:flex-row items-end sm:items-center justify-end gap-2 sm:gap-4 w-full">
          <div className="flex w-full justify-between items-center">
            {/* 총 갯수 표시 */}
            {userMeasureList && (
              <>
              <div className="text-base text-sub800 dark:text-sub100 ">
                {t('_all')} <span className="font-semibold text-black dark:text-white">{userMeasureList.total}</span>{t('unit_cases')}
              </div>
              <div className="flex items-center gap-4 ">
              <Select
                onValueChange={handleSortChange}
                defaultValue={sort}
              >
                <SelectTrigger className="max-w-[120px]">
                  <SelectValue placeholder={t('select_desc')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">{t('select_desc')}</SelectItem>
                  <SelectItem value="asc">{t('select_asc')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            </>
            )}
            
          </div>
        </div>
      </div>
    
    {isListLoading ? (
      <CenterUserMeasureListSkeleton />
      ) : (
        userMeasureList && (
          <>
            <CenterUserMeasureList
              measures={userMeasureList.measurement_list ?? []}
              setMeasureSn={setMeasureSn}
              setMeasureType={setMeasureType}
              setCurrentTab={setCurrentTab}
              selectCompareSn={selectCompareSn}
              setCompareType={setCompareType}
              onRefetch={onRefetch}
              isDeleteMode={isMainAdmin && isDeleteMode}
              isMyPage={isMyPage}
            />
            <CustomPagination
              total={userMeasureList.total}
              page={userMeasureList.current_page}
              last_page={userMeasureList.total_pages}
              limit={userMeasureList.limit}
            /> 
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
        )
      )}
    </>
);
};

export default CenterUserMeasureListContainer;
