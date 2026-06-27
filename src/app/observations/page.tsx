"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function ObservationsPage() {
  const [students, setStudents] = useState<string[]>([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [observation, setObservation] = useState("");
  
  const [aiFeedback, setAiFeedback] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 학생 명단 불러오기
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const docRef = doc(db, "settings", "classInfo");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().students) {
          const studentString = docSnap.data().students;
          const currentStudents = studentString.split(",").map((s: string) => s.trim()).filter(Boolean);
          setStudents(currentStudents);
          if (currentStudents.length > 0) {
            setSelectedStudent(currentStudents[0]);
          }
        }
      } catch (error) {
        console.error("학생 명단 불러오기 실패:", error);
      }
    };
    fetchStudents();
  }, []);

  // AI 분석 요청 핸들러
  const handleAnalyze = async () => {
    if (!observation.trim()) {
      alert("관찰 내용을 먼저 입력해주세요.");
      return;
    }

    setIsAnalyzing(true);
    setAiFeedback(""); // 기존 결과 초기화

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ observationText: observation }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI 요청 실패");
      }

      setAiFeedback(data.result);
    } catch (error: any) {
      console.error("AI 분석 에러:", error);
      alert("AI 분석 중 오류가 발생했습니다: " + error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 결과 저장 핸들러
  const handleSave = async () => {
    if (!selectedStudent || !observation || !aiFeedback) {
      alert("학생을 선택하고 분석 결과를 먼저 받아주세요.");
      return;
    }

    setIsSaving(true);
    try {
      await addDoc(collection(db, "observations"), {
        studentName: selectedStudent,
        originalObservation: observation,
        aiFeedback: aiFeedback,
        createdAt: serverTimestamp(),
      });
      alert(`🎉 ${selectedStudent} 학생의 관찰 일지가 성공적으로 저장되었습니다!`);
      // 폼 초기화 (옵션)
      setObservation("");
      setAiFeedback("");
    } catch (error) {
      console.error("저장 실패:", error);
      alert("저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2 mb-2">
        <span>📝</span> AI 학생 관찰 일지
      </h1>
      <p className="text-gray-500 mb-8">학생의 특이사항을 기록하면 AI 수석 교사가 따뜻한 조언과 함께 요약해줍니다.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 왼쪽: 입력 폼 */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700">관찰 대상 학생</label>
            <select 
              value={selectedStudent} 
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 focus:bg-white cursor-pointer font-medium"
            >
              {students.length === 0 ? (
                <option value="">학생 명단 없음 (설정에서 등록 필요)</option>
              ) : (
                students.map(s => <option key={s} value={s}>{s}</option>)
              )}
            </select>
          </div>

          <div className="flex flex-col gap-2 flex-1">
            <label className="text-sm font-bold text-gray-700">오늘의 관찰 기록</label>
            <textarea 
              placeholder="예: 오늘 쉬는 시간에 철수가 넘어진 친구를 보고 가장 먼저 달려가서 보건실에 데려다 주었다. 하지만 수업 시간에는 평소보다 집중하지 못하고 창밖을 자주 보는 모습을 보였다." 
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              className="w-full h-full min-h-[250px] px-4 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-y bg-gray-50 focus:bg-white leading-relaxed"
            />
          </div>

          <button 
            onClick={handleAnalyze}
            disabled={isAnalyzing || students.length === 0}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold rounded-xl hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                AI 수석 교사가 분석 중...
              </>
            ) : (
              <>
                <span>✨</span> AI 요약 및 지도 조언 받기
              </>
            )}
          </button>
        </div>

        {/* 오른쪽: AI 결과 */}
        <div className="bg-purple-50/50 p-6 rounded-3xl border border-purple-100 flex flex-col">
          <h2 className="text-lg font-bold text-purple-800 mb-4 flex items-center gap-2">
            <span>💡</span> AI 수석 교사의 피드백
          </h2>
          
          <div className="flex-1 bg-white p-5 rounded-2xl shadow-sm border border-purple-50 min-h-[300px] overflow-y-auto">
            {isAnalyzing ? (
              <div className="h-full flex flex-col items-center justify-center text-purple-400 gap-3">
                <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
                <p>기록을 꼼꼼히 읽고 있습니다...</p>
              </div>
            ) : aiFeedback ? (
              <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {aiFeedback}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-center">
                좌측에 관찰 기록을 작성하고<br/>버튼을 눌러 분석을 받아보세요.
              </div>
            )}
          </div>

          <button 
            onClick={handleSave}
            disabled={isSaving || !aiFeedback}
            className="mt-6 w-full py-4 bg-white border-2 border-purple-600 text-purple-700 font-bold rounded-xl hover:bg-purple-50 transition-colors disabled:opacity-50 disabled:border-gray-200 disabled:text-gray-400 flex items-center justify-center gap-2"
          >
            {isSaving ? "저장 중..." : "💾 이 기록과 피드백을 영구 저장하기"}
          </button>
        </div>
      </div>
    </div>
  );
}
