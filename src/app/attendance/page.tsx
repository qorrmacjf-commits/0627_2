"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

type AttendanceStatus = "출석" | "결석" | "지각" | "조퇴";

export default function AttendancePage() {
  const [date, setDate] = useState(() => {
    // 기본 날짜를 오늘로 설정 (YYYY-MM-DD)
    const today = new Date();
    // 로컬 시간대 기준으로 YYYY-MM-DD 변환
    const offset = today.getTimezoneOffset() * 60000;
    const localDate = new Date(today.getTime() - offset);
    return localDate.toISOString().split('T')[0];
  });
  
  const [students, setStudents] = useState<string[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // 1. 설정에서 학생 명단 불러오기
  // 2. 선택된 날짜의 출결 데이터 불러오기
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // 학생 명단 가져오기 (settings/classInfo)
        const settingsRef = doc(db, "settings", "classInfo");
        const settingsSnap = await getDoc(settingsRef);
        let currentStudents: string[] = [];
        
        if (settingsSnap.exists() && settingsSnap.data().students) {
          const studentString = settingsSnap.data().students;
          // 콤마로 구분된 문자열을 배열로 변환
          currentStudents = studentString.split(",").map((s: string) => s.trim()).filter(Boolean);
          setStudents(currentStudents);
        }

        // 해당 날짜의 출결 데이터 가져오기 (attendance/YYYY-MM-DD)
        const attendanceRef = doc(db, "attendance", date);
        const attendanceSnap = await getDoc(attendanceRef);
        
        if (attendanceSnap.exists() && attendanceSnap.data().records) {
          // 저장된 출결 데이터가 있으면 적용
          setAttendance(attendanceSnap.data().records);
        } else {
          // 저장된 데이터가 없으면 모두 '출석'으로 초기화
          const initialAttendance: Record<string, AttendanceStatus> = {};
          currentStudents.forEach(student => {
            initialAttendance[student] = "출석";
          });
          setAttendance(initialAttendance);
        }
      } catch (error) {
        console.error("데이터 불러오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [date]); // 날짜(date)가 변경될 때마다 데이터를 다시 불러옵니다.

  // 개별 학생 출결 상태 변경 핸들러
  const handleStatusChange = (studentName: string, status: AttendanceStatus) => {
    setAttendance(prev => ({
      ...prev,
      [studentName]: status
    }));
  };

  // 전체 출결 저장 핸들러
  const handleSave = async () => {
    setIsSaving(true);
    try {
      const docRef = doc(db, "attendance", date);
      await setDoc(docRef, {
        date,
        records: attendance,
        updatedAt: new Date()
      });
      alert(`🎉 ${date} 날짜의 출결 현황이 안전하게 저장되었습니다!`);
    } catch (error) {
      console.error("출결 저장 실패:", error);
      alert("출결 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  // 상태별 카드 색상 지정 함수
  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case "출석": return "bg-green-100 text-green-700 border-green-200";
      case "결석": return "bg-red-100 text-red-700 border-red-200";
      case "지각": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "조퇴": return "bg-orange-100 text-orange-700 border-orange-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8">
      {/* 헤더 및 날짜 선택 영역 */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2 mb-2">
            <span>✅</span> 출결 상황판
          </h1>
          <p className="text-gray-500">클릭 한 번으로 학생들의 출결 상태를 빠르게 체크하세요.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100">
          <label className="font-semibold text-gray-600">날짜 선택</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)}
            className="border-none focus:ring-0 text-blue-600 font-bold text-lg cursor-pointer bg-blue-50/50 px-3 py-1 rounded-xl"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center items-center py-32 text-gray-500 gap-3">
            <div className="w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
            <span className="text-lg">출결 데이터를 불러오는 중입니다...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center gap-4">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center text-5xl">👨‍🎓</div>
            <p className="text-2xl text-gray-600 font-bold">학생 명단이 비어있습니다!</p>
            <p className="text-gray-500 text-lg">먼저 오른쪽 위 <strong>[⚙️ 설정]</strong> 메뉴에서 학급 기본 정보와 학생 명단을 등록해주세요.</p>
          </div>
        ) : (
          <div>
            {/* 상단 통계 요약 대시보드 */}
            <div className="bg-gray-50/80 p-6 border-b border-gray-100 grid grid-cols-4 gap-4 text-center">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                <p className="text-gray-500 font-bold mb-1">출석</p>
                <p className="text-3xl font-black text-green-600">{Object.values(attendance).filter(s => s === "출석").length}<span className="text-lg font-medium text-gray-400 ml-1">명</span></p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                <p className="text-gray-500 font-bold mb-1">결석</p>
                <p className="text-3xl font-black text-red-600">{Object.values(attendance).filter(s => s === "결석").length}<span className="text-lg font-medium text-gray-400 ml-1">명</span></p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                <p className="text-gray-500 font-bold mb-1">지각</p>
                <p className="text-3xl font-black text-yellow-500">{Object.values(attendance).filter(s => s === "지각").length}<span className="text-lg font-medium text-gray-400 ml-1">명</span></p>
              </div>
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                <p className="text-gray-500 font-bold mb-1">조퇴</p>
                <p className="text-3xl font-black text-orange-500">{Object.values(attendance).filter(s => s === "조퇴").length}<span className="text-lg font-medium text-gray-400 ml-1">명</span></p>
              </div>
            </div>

            {/* 출결 체크 리스트 영역 */}
            <div className="p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {students.map((student, idx) => {
                const currentStatus = attendance[student] || "출석";
                return (
                  <div key={student} className={`p-5 rounded-2xl border-2 transition-all duration-200 ${getStatusColor(currentStatus)} flex flex-col gap-4 hover:shadow-md`}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 bg-white/60 rounded-full flex items-center justify-center text-sm font-bold opacity-70">{idx + 1}</span>
                        <span className="font-bold text-xl">{student}</span>
                      </div>
                      <span className="text-sm font-black bg-white/60 px-3 py-1.5 rounded-xl shadow-sm">{currentStatus}</span>
                    </div>
                    
                    {/* 4가지 상태 토글 버튼 */}
                    <div className="grid grid-cols-4 gap-1.5 mt-1 bg-white/30 p-1.5 rounded-xl">
                      {(["출석", "결석", "지각", "조퇴"] as AttendanceStatus[]).map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(student, status)}
                          className={`text-sm py-2 rounded-lg font-bold transition-all ${
                            currentStatus === status 
                              ? "bg-white shadow-sm ring-1 ring-black/5 text-gray-800 transform scale-105" 
                              : "hover:bg-white/40 text-gray-600 opacity-60"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 하단 저장 버튼 영역 */}
            <div className="p-6 border-t border-gray-100 flex justify-end bg-gray-50 rounded-b-3xl">
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="px-10 py-4 bg-green-600 text-white font-bold text-lg rounded-2xl hover:bg-green-700 hover:shadow-lg hover:-translate-y-0.5 transition-all shadow-md disabled:opacity-50 disabled:hover:translate-y-0 flex items-center gap-3"
              >
                {isSaving ? (
                  <>
                    <span className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></span>
                    저장 중...
                  </>
                ) : (
                  <>
                    <span>💾</span> 현재 출결 상태 저장하기
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
