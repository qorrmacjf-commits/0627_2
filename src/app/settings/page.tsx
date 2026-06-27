"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function SettingsPage() {
  const [grade, setGrade] = useState("");
  const [classNum, setClassNum] = useState("");
  const [students, setStudents] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 기존에 저장된 학급 설정 불러오기
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        // 혹시 무한 로딩이 걸릴 경우를 대비해 5초 타임아웃 추가
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error("서버 응답 시간 초과 (데이터베이스 연결 안됨)")), 5000)
        );
        
        const docRef = doc(db, "settings", "classInfo");
        const docSnap = await Promise.race([getDoc(docRef), timeoutPromise]) as any;
        
        if (docSnap && docSnap.exists && docSnap.exists()) {
          const data = docSnap.data();
          setGrade(data.grade || "");
          setClassNum(data.classNum || "");
          setStudents(data.students || "");
        }
      } catch (error: any) {
        console.error("설정 불러오기 실패:", error);
        alert("데이터베이스 연결 오류: " + error.message + "\n\nFirestore Database가 생성되었는지 확인해주세요.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // 설정 저장하기
  const handleSave = async () => {
    if (!grade || !classNum || !students.trim()) {
      alert("학년, 반, 학생 명단을 모두 입력해주세요.");
      return;
    }

    setIsSaving(true);
    try {
      const docRef = doc(db, "settings", "classInfo");
      await setDoc(docRef, {
        grade,
        classNum,
        students,
        updatedAt: new Date()
      });
      alert(`🎉 ${grade}학년 ${classNum}반 설정이 성공적으로 저장되었습니다!`);
    } catch (error: any) {
      console.error("설정 저장 실패:", error);
      alert("설정 저장 오류 원인: " + error.message + "\n\nFirestore Database 보안 규칙이 true인지 다시 확인해주세요!");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20 text-gray-500 gap-3">
        <div className="w-6 h-6 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        학급 설정을 불러오는 중입니다...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">⚙️ 학급 설정</h1>

      <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">기본 정보 입력</h2>
        
        <div className="flex flex-col gap-8">
          {/* 학년/반 입력 */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">학년 / 반</label>
            <div className="flex gap-4">
              <div className="relative flex-1">
                <input 
                  type="number" 
                  placeholder="학년" 
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white pr-10 text-lg"
                />
                <span className="absolute right-4 top-3 text-gray-400 font-medium">학년</span>
              </div>
              <div className="relative flex-1">
                <input 
                  type="number" 
                  placeholder="반" 
                  value={classNum}
                  onChange={(e) => setClassNum(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white pr-10 text-lg"
                />
                <span className="absolute right-4 top-3 text-gray-400 font-medium">반</span>
              </div>
            </div>
          </div>
          
          {/* 학생 명단 입력 */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">학생 명단</label>
            <p className="text-xs text-gray-500 mb-2">학생 이름을 콤마(,)로 구분하여 입력해주세요. (예: 홍길동, 김철수, 이영희)</p>
            <textarea 
              placeholder="여기에 학생 명단을 복사해서 붙여넣으세요..." 
              value={students}
              onChange={(e) => setStudents(e.target.value)}
              className="w-full px-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow resize-y min-h-[150px] bg-gray-50 focus:bg-white leading-relaxed text-lg"
            />
          </div>
        </div>
        
        {/* 저장 버튼 */}
        <div className="mt-8 pt-6 border-t flex justify-end">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                저장 중...
              </>
            ) : (
              "설정 저장하기"
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
