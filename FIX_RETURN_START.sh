#!/bin/bash
# App.jsx 파일에서 "  return (" 찾아서 그 다음 줄에 "    <>" 추가하기

# 수동으로:
# 1. App.jsx 열기
# 2. Ctrl+F로 "return (" 검색
# 3. 아래처럼 수정:

# 기존:
  return (
    <div className="App">

# 변경:
  return (
    <>
      <Toaster position="top-center" />
      
      {showContinueDialog && savedProgress && (
        <ContinueDialog
          progress={savedProgress.progress_percent}
          onContinue={handleContinue}
          onStartNew={handleStartNew}
        />
      )}
      
      <div className="App">
