// "저에 대해 물어보세요" 챗봇 버튼. 챗봇(백엔드 /api/chat)은 아직 만들지 않았다.
export function ChatbotButton() {
  return (
    <button
      type="button"
      aria-disabled="true"
      title="챗봇은 아직 만들지 않았습니다"
      className="fixed right-4 bottom-5 z-30 cursor-not-allowed rounded-full bg-ink px-4.5 py-3.5 text-sm font-bold text-white shadow-xl shadow-ink/25 sm:right-5 sm:bottom-6"
    >
      저에 대해 물어보세요 · 미구현
    </button>
  )
}
