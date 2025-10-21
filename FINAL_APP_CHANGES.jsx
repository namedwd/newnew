/**
 * App.jsx 최종 수정 사항
 * 
 * 아래 코드를 App.jsx return 문 맨 위에 추가하세요!
 */

return (
  <>
    {/* 토스트 알림 */}
    <Toaster 
      position="top-center"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#333',
          color: '#fff',
        },
      }}
    />

    {/* 이어하기 다이얼로그 */}
    {showContinueDialog && savedProgress && (
      <ContinueDialog
        progress={savedProgress.progress_percent}
        onContinue={handleContinue}
        onStartNew={handleStartNew}
      />
    )}

    {/* 기존 JSX 내용... */}
    <div className="App">
      {/* ... */}
    </div>
  </>
)
