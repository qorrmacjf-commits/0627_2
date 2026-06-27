"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";

export default function CreateAnnouncement() {
  const router = useRouter(); // 작성 후 목록으로 돌아가기 위해 사용
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 폼 제출 이벤트 핸들러
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // 기본 새로고침 동작 방지
    
    // 입력값 검증
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 모두 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Firebase Firestore에 'announcements' 컬렉션 하위 문서로 데이터 추가
      await addDoc(collection(db, "announcements"), {
        title,
        content,
        createdAt: serverTimestamp(), // 서버 시간으로 저장
      });
      
      alert("공지사항이 성공적으로 등록되었습니다! 🎉");
      router.push("/announcements"); // 목록 페이지로 자동 이동
    } catch (error) {
      console.error("공지사항 등록 오류:", error);
      alert("공지사항 등록 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false); // 상태 초기화
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="mb-8">
        <Link href="/announcements" className="text-gray-500 hover:text-blue-600 mb-6 inline-flex items-center gap-2 transition-colors font-medium">
          ← 목록으로 돌아가기
        </Link>
        <h1 className="text-3xl font-bold text-gray-800">✍️ 새 공지사항 작성</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <label className="text-sm font-bold text-gray-700">공지사항 제목</label>
          <input 
            type="text" 
            placeholder="제목을 입력하세요 (예: 6월 4주차 학급 안내사항)" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-5 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow bg-gray-50 focus:bg-white text-lg"
          />
        </div>
        
        <div className="flex flex-col gap-3">
          <label className="text-sm font-bold text-gray-700">공지사항 내용</label>
          <textarea 
            placeholder="학생들과 학부모님들께 알릴 내용을 자세히 작성해주세요." 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-5 py-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow resize-y min-h-[300px] bg-gray-50 focus:bg-white leading-relaxed text-lg"
          />
        </div>

        <div className="pt-6 border-t border-gray-100 flex justify-end gap-4">
          <Link 
            href="/announcements"
            className="px-8 py-3.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
          >
            취소
          </Link>
          <button 
            type="submit"
            disabled={isSubmitting}
            className="px-10 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                등록 중...
              </>
            ) : (
              "등록하기"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
