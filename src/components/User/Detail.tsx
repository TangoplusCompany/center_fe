"use client";

import React, { ComponentProps, useEffect, useMemo, useState } from "react";
import CenterUserInformation from "@/components/User/Information";
import { ComparePair, CompareSlot } from "@/types/compare";
import { useMeasureListForDetail } from "@/hooks/api/user/useMeasureListForDetail";
import { MeasurePickerDialog } from "../Measure/Compare/CompareMeasurePickerDialog";
import CenterUserMeasureListContainer from "./MeasureListContainer";
import CompareContainer from "../Measure/Compare/CompareContainer";
import CenterUserDashboardContainer from "./DashBoardContainer";
import MeasureDetailContainer from "../Measure/DetailContainer";
import AIUserContainer from "./ai/UserContainer";
import { useQueryParams } from "@/hooks/utils/useQueryParams";
import { useGetUserMeasureList } from "@/hooks/api/user/useGetUserMeasureList";
import { IUserMeasureList } from "@/types/user";
import { MeasureType } from "@/types/measure";
import { ComparePagination } from "../Measure/Rom/PickerDialog";
import { useTranslations } from "next-intl";
import { useGetMeasureListByType } from "@/hooks/api/measure/useGetMeasureListByType";


export type viewType = "latest" | "dashboard" | "history" | "userInfo";
const UserDetail = ({ 
  userUUID,
  userSn,
  currentTab = "latest",
  setCurrentTab,
  comparePair,
  setComparePair,
  compareType,
  setCompareType,
  isMyPage = false,
  aiExerciseOpen: externalAiExerciseOpen,
  setAiExerciseOpen: externalSetAiExerciseOpen,
}: {
  userUUID: string;
  userSn: number;
  currentTab?: string;
  setCurrentTab ?: (tab : viewType) => void;
  comparePair: ComparePair;
  setComparePair: React.Dispatch<React.SetStateAction<ComparePair>>;
  compareType: MeasureType | undefined;
  setCompareType: (ct: MeasureType) => void;
  isMyPage?: boolean;
  aiExerciseOpen?: boolean;
  setAiExerciseOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const t = useTranslations("Index");
  const [measureSn, setMeasureSn] = useState<number>();
  const [measureType, setMeasureType] = useState<MeasureType>(); // 측정 클릭했을 때 처음 나올 measureType 및 tab으로 관리될 type
  const [isListClick, setIsListClick] = useState(false); 

  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);
  const [internalAiExerciseOpen, setInternalAiExerciseOpen] = React.useState(false);
  const aiExerciseOpen = externalAiExerciseOpen ?? internalAiExerciseOpen;
  const setAiExerciseOpen = externalSetAiExerciseOpen ?? setInternalAiExerciseOpen;
  const [isCompareDialogOpen, setIsCompareDialogOpen] = React.useState(false);
  const [activeSlot, setActiveSlot] = React.useState<CompareSlot>(0);
  type DialogPaginationType = ComponentProps<typeof MeasurePickerDialog>["pagination"];
  // 1. URL 쿼리 파라미터 가져오기
  const { setQueryParam, query } = useQueryParams();
  const page = query.page || "1";
  const limit = query.limit || "20";
  const sort = query.sort || "desc";
  const from = query.from;
  const to = query.to;

  const [isDeleteMode, setIsDeleteMode] = useState(false);
  // 2. API 데이터 패칭 훅
  const { data: dateChangeMeasureList } = useMeasureListForDetail({
    user_sn: userSn,
    isMyPage,
  });


  const {
    data: userMeasureList,
    isLoading: isListLoading,
    refetch
  } = useGetUserMeasureList<IUserMeasureList>({
    page,
    limit,
    user_sn: userSn,
    from,
    to,
    sort,
    isMyPage,
  });

  // 1. 다이얼로그용 페이지 상태 (부모에 선언)
  const [dialogPage, setDialogPage] = useState(1);
  const DIALOG_LIMIT = 5; // 페이지당 노출 개수

  const {
    data: userMeasureListForCompare,
  } = useGetMeasureListByType<IUserMeasureList>({
    type: compareType ?? "basic",
    page: dialogPage,
    limit: DIALOG_LIMIT,
    user_sn: userSn,
    isMyPage,
    enabled: isCompareDialogOpen, // 열렸을 때만 실행
  });

  // 2. compareType 변경 시 1페이지로 리셋
  useEffect(() => {
    setDialogPage(1);
  }, [compareType]);

  const total = userMeasureListForCompare?.total ?? 0;
  const dialogPagination: ComparePagination = useMemo(() => ({
    page: dialogPage,
    total,
    limit: DIALOG_LIMIT,
    last_page: Math.max(1, Math.ceil(total / DIALOG_LIMIT)),
    setPage: setDialogPage,
  }), [total, dialogPage]);

  // 4. 기존 filteredItems, pagedItems 삭제 후 바로 사용
  const compareList = userMeasureListForCompare?.measurement_list ?? [];
  

  useEffect(() => {
    if (currentTab !== "latest" && (!comparePair[0] || !comparePair[1])) {
      setComparePair([undefined, undefined]);
      return;
    }
    // history에서 클릭 시 
    if (isListClick) {
      setIsListClick(false); 
      return;
    }
    if (measureSn) return;

    // 처음 user에 들어왔을 때 선택된 Sn이 없을 때만
    if (!measureSn && dateChangeMeasureList?.measurement_list) {
      const list = dateChangeMeasureList.measurement_list;
      const targetIndex = list.findIndex(
        (m) =>
          m.has_basic === 1 ||
          m.has_rom === 1 ||
          m.has_bia === 1 ||
          m.has_gait === 1 ||
          m.has_moire === 1
      );
      if (targetIndex !== -1) {
        const selectedMeasure = list[targetIndex];
        setMeasureSn(selectedMeasure.measure_sn);
      } 
    }


  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab, dateChangeMeasureList, isListClick, measureSn]); 

  // 측정 삭제 등으로 리스트가 비거나 현재 선택된 measureSn이 사라진 경우 동기화
  useEffect(() => {
    const list = userMeasureList?.measurement_list;
    if (!list) return;

    if (list.length === 0) {
      setMeasureSn(undefined);
      return;
    }

    if (measureSn && !list.some((m) => m.measure_sn === measureSn)) {
      const nextValid = list.find(
        (m) =>
          m.has_basic === 1 ||
          m.has_rom === 1 ||
          m.has_bia === 1 ||
          m.has_gait === 1 ||
          m.has_moire === 1
      );
      setMeasureSn(nextValid?.measure_sn);
    }
  }, [userMeasureList, measureSn]);

  // 4. 핸들러 함수들
  const handleSortChange = (value: string) => {
    setQueryParam([
      ["sort", value], 
      ["page", "1"]
    ]);
  };

  const selectCompareSn = (sn: number, slot: CompareSlot) => {
    setComparePair((prev) => {
      const next: ComparePair = [...prev]; 
      next[slot] = sn;
      return next;                         
    });
  };

  const onCompareDialogOpen = (slot: CompareSlot) => {
    setActiveSlot(slot);
    setIsCompareDialogOpen(true);
  };

  // 탭이 변경되면 AI 운동 추천 화면 닫기
  useEffect(() => {
    setAiExerciseOpen(false);
  }, [currentTab, setAiExerciseOpen]);

  const initCompare = comparePair[0] !== undefined || comparePair[1] !== undefined;
  return (
    <div className="w-full h-full flex flex-col gap-4 lg:gap-4">
      {aiExerciseOpen && (
        <div className="flex flex-col gap-4">
          {/* 뒤로가기 버튼 */}
          <button
            onClick={() => setAiExerciseOpen(false)}
            className="flex items-center gap-2 text-sm text-sub700 hover:text-sub900 transition-colors w-fit"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            <span>{t('btn_previous')}</span>
          </button>
          
          <AIUserContainer 
            user_uuid={userUUID}
            user_sn={`${userSn}`}
          />
        </div>
      )}
      {(currentTab === "latest") && (
        <div className="w-full h-full flex flex-col gap-4">
          <MeasureDetailContainer
            measureList={userMeasureList?.measurement_list}
            currentTab={currentTab}
            setCurrentTab={setCurrentTab}
            measureType={measureType ?? "basic"}
            setMeasureType={setMeasureType}
            userSn={String(userSn)}
            measureSn={measureSn}
            setMeasureSn={setMeasureSn}
            uuid={userUUID}
            isMyPage={isMyPage}
            isDatePickerOpen={isDatePickerOpen}
            onDatePickerOpenChange={setIsDatePickerOpen}
            aiExerciseOpen={aiExerciseOpen}
            setAiExerciseOpen={setAiExerciseOpen}
            />
        </div>
      )}
      {!aiExerciseOpen && currentTab === "dashboard" && (
        <CenterUserDashboardContainer
          userSn={userSn}
          isMyPage={isMyPage} 
          fromROMContainer={false}        
          />
      )}

      {!aiExerciseOpen && currentTab === "history" && (
        <>
          {initCompare ? (
            <CompareContainer
              userSn={String(userSn)}
              comparePair={comparePair}
              setComparePair={setComparePair}
              onCompareDialogOpen={onCompareDialogOpen}
              compareType={compareType}
              setCompareType={setCompareType}
              isMyPage={isMyPage}
            />
          ) :  (
            <CenterUserMeasureListContainer
              userMeasureList={userMeasureList!}
              handleSortChange={handleSortChange}
              sort={sort}
              setMeasureSn={ setMeasureSn }
              setMeasureType={ setMeasureType }
              setCompareType={ setCompareType }
              setCurrentTab={ setCurrentTab }
              selectCompareSn={selectCompareSn}
              onRefetch={refetch}
              isDeleteMode={isDeleteMode}
              setIsDeleteMode={setIsDeleteMode}
              isMyPage={isMyPage}
              isListLoading={isListLoading}
            />
          ) }
        </>
      )}

      <MeasurePickerDialog
        open={isCompareDialogOpen}
        items={compareList} 
        comparePair={comparePair}
        activeSlot={ activeSlot }
        onOpenChange={setIsCompareDialogOpen}
        selectCompareSn={(sn, slot) => {
          selectCompareSn(sn, slot);
          setIsCompareDialogOpen(false);
        }}
        compareType={compareType}
        pagination={dialogPagination as DialogPaginationType}
      />

      {!aiExerciseOpen && currentTab === "userInfo" && 
        <CenterUserInformation 
          userSn={userSn} 
          isMyPage={isMyPage} />
        }

    </div>
  );
};

export default UserDetail;
