"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

// 공지사항 데이터 타입 정의
interface Announcement {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Firebase Firestore에서 'announcements' 컬렉션의 데이터를 실시간으로 불러옵니다. (최신순 정렬)
    const q = query(collection(db, "announcements"), orderBy("createdAt", "desc"));
    
    // 데이터 변경을 감지하는 리스너 등록
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const data: Announcement[] = [];
      querySnapshot.forEach((doc) => {
        data.push({
          id: doc.id,
          title: doc.data().title,
          content: doc.data().content,
          createdAt: doc.data().createdAt?.toDate() || new Date(),
        });
      });
      setAnnouncements(data);
      setLoading(false);
    });

    // 컴포넌트가 화면에서 사라질 때 리스너를 해제하여 메모리 누수를 방지합니다.
    return () => unsubscribe();
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <span>📢</span> 공지사항 관리
        </h1>
        <Link 
          href="/announcements/create"
          className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
        >
          <span>✍️</span> 새 공지 작성
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20 text-gray-400 gap-3">
          <div className="w-6 h-6 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          공지사항을 불러오는 중입니다...
        </div>
      ) : announcements.length === 0 ? (
        <div className="bg-white p-16 rounded-3xl shadow-sm border border-gray-100 text-center flex flex-col items-center gap-4">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-4xl">📭</div>
          <p className="text-xl text-gray-500 font-medium">아직 등록된 공지사항이 없습니다.</p>
          <p className="text-gray-400 text-sm">새 공지 작성 버튼을 눌러 첫 공지를 남겨보세요!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {announcements.map((item) => (
            <div key={item.id} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-all group">
              <h2 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors">{item.title}</h2>
              <p className="text-sm text-gray-400 mb-6 flex items-center gap-1">
                <span>🕒</span>
                {item.createdAt.toLocaleDateString("ko-KR", {
                  year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
                })}
              </p>
              <div className="text-gray-700 whitespace-pre-wrap leading-relaxed bg-gray-50 p-5 rounded-2xl">
                {item.content}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
