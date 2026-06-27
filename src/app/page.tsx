"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type TimetableItem = {
  period: string;
  subject: string;
  time: string;
};

const defaultTimetable: TimetableItem[] = [
  { period: "1교시", subject: "국어", time: "09:00 - 09:40" },
  { period: "2교시", subject: "영어", time: "09:50 - 10:30" },
  { period: "3교시", subject: "수학", time: "10:40 - 11:20" },
  { period: "4교시", subject: "과학", time: "11:30 - 12:10" },
  { period: "5교시", subject: "사회", time: "13:00 - 13:40" },
  { period: "6교시", subject: "체육", time: "13:50 - 14:30" },
  { period: "7교시", subject: "미술", time: "14:40 - 15:20" },
];

export default function Home() {
  const [timetable, setTimetable] = useState<TimetableItem[]>(defaultTimetable);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 시간표 데이터 불러오기
  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const docRef = doc(db, "settings", "timetable");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().items) {
          setTimetable(docSnap.data().items);
        }
      } catch (error) {
        console.error("시간표 불러오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTimetable();
  }, []);

  // 시간표 입력 변경 핸들러
  const handleTimetableChange = (index: number, field: keyof TimetableItem, value: string) => {
    const newTimetable = [...timetable];
    newTimetable[index] = { ...newTimetable[index], [field]: value };
    setTimetable(newTimetable);
  };

  // 시간표 저장 핸들러
  const handleSaveTimetable = async () => {
    try {
      const docRef = doc(db, "settings", "timetable");
      await setDoc(docRef, { items: timetable, updatedAt: new Date() });
      setIsEditing(false);
    } catch (error) {
      console.error("시간표 저장 실패:", error);
      alert("시간표 저장 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* 환영 인사 및 요약 섹션 */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 rounded-3xl shadow-lg text-white">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-3">선생님, 환영합니다! 👋</h1>
            <p className="text-blue-100 text-lg">오늘도 즐거운 하루 되세요. 학급의 주요 현황을 한눈에 확인하실 수 있습니다.</p>
          </div>
        </div>
      </section>

      {/* 주요 메뉴 바로가기 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 공지사항 카드 */}
        <Link 
          href="/announcements" 
          className="group block bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:border-blue-500 hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">공지사항 관리</h2>
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📢</div>
          </div>
          <p className="text-gray-500 mb-4">학급 학생들에게 알릴 중요한 공지사항을 작성하고 관리합니다.</p>
          <div className="text-blue-600 font-medium flex items-center gap-1">
            이동하기 <span className="group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </Link>

        {/* 출결 관리 카드 */}
        <Link 
          href="/attendance" 
          className="group block bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:border-green-500 hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800 group-hover:text-green-600 transition-colors">출결 상황판</h2>
            <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">✅</div>
          </div>
          <p className="text-gray-500 mb-4">오늘 학생들의 출석, 결석, 지각, 조퇴 현황을 빠르게 체크합니다.</p>
          <div className="text-green-600 font-medium flex items-center gap-1">
            이동하기 <span className="group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </Link>

        {/* AI 관찰일지 카드 */}
        <Link 
          href="/observations" 
          className="group block bg-white p-6 rounded-3xl shadow-sm border border-purple-200 hover:border-purple-500 hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800 group-hover:text-purple-600 transition-colors flex items-center gap-1">AI 관찰일지</h2>
            <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">✨</div>
          </div>
          <p className="text-gray-500 mb-4">학생 관찰 내용을 적으면 AI 수석 교사가 요약하고 조언해 줍니다.</p>
          <div className="text-purple-600 font-bold flex items-center gap-1">
            이동하기 <span className="group-hover:translate-x-1 transition-transform">→</span>
          </div>
        </Link>
      </div>

      {/* 추가 정보 섹션 (시간표 & 급식) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 오늘의 시간표 */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span>📅</span> 오늘의 시간표
            </h2>
            {isEditing ? (
              <button 
                onClick={handleSaveTimetable}
                className="text-sm bg-blue-600 text-white font-bold px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                저장하기
              </button>
            ) : (
              <button 
                onClick={() => setIsEditing(true)}
                className="text-sm bg-gray-100 text-gray-600 font-bold px-4 py-1.5 rounded-lg hover:bg-gray-200 transition-colors"
              >
                수정하기
              </button>
            )}
          </div>
          
          <div className="space-y-2.5 flex-1">
            {isLoading ? (
              <div className="h-full flex items-center justify-center text-gray-400 py-10">시간표를 불러오는 중입니다...</div>
            ) : (
              timetable.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors border border-transparent">
                  <div className="flex items-center gap-3 w-1/2">
                    <span className="w-12 shrink-0 text-center text-sm font-bold text-blue-600 bg-blue-100 py-1 rounded-lg">{item.period}</span>
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={item.subject} 
                        onChange={(e) => handleTimetableChange(i, "subject", e.target.value)}
                        className="w-full bg-white border border-blue-300 rounded-md px-2 py-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="과목"
                      />
                    ) : (
                      <span className="font-bold text-gray-800">{item.subject}</span>
                    )}
                  </div>
                  <div className="w-1/2 flex justify-end">
                    {isEditing ? (
                      <input 
                        type="text" 
                        value={item.time} 
                        onChange={(e) => handleTimetableChange(i, "time", e.target.value)}
                        className="w-28 bg-white border border-blue-300 rounded-md px-2 py-1 text-sm text-gray-600 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="시간"
                      />
                    ) : (
                      <span className="text-sm font-medium text-gray-500">{item.time}</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* 오늘의 급식 */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span>🍱</span> 오늘의 급식
            </h2>
            <span className="text-sm text-orange-600 font-medium bg-orange-50 px-3 py-1 rounded-full">중식</span>
          </div>
          <div className="bg-orange-50/50 p-6 rounded-3xl border border-orange-100 flex-1 flex flex-col items-center justify-center">
            <ul className="space-y-3 text-lg font-medium text-gray-700 text-center">
              <li>친환경 혼합잡곡밥</li>
              <li>한우 미역국</li>
              <li>수제 돈육 떡갈비구이</li>
              <li>매콤달콤 떡볶이</li>
              <li>배추김치 / 골드키위</li>
            </ul>
            <div className="mt-8 text-sm text-gray-400 bg-white/60 px-4 py-2 rounded-xl">
              * 급식 식단은 디자인 확인을 위한 임시 데이터입니다.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
