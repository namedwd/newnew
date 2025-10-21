import re

# App.jsx 읽기
with open('src/App.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# return ( 뒤에 <> 추가
# "  return (\n    <div className=\"App\">" 를 찾아서
# "  return (\n    <>\n      <Toaster />\n      ...\n      <div className=\"App\">" 로 변경

# 패턴 찾기
pattern = r'(  return \()\s*(<div className="App">)'

replacement = r'''\1
    <>
      <Toaster position="top-center" />
      
      {showContinueDialog && savedProgress && (
        <ContinueDialog
          progress={savedProgress.progress_percent}
          onContinue={handleContinue}
          onStartNew={handleStartNew}
        />
      )}
      
      \2'''

# 치환
new_content = re.sub(pattern, replacement, content)

# 저장
with open('src/App.jsx', 'w', encoding='utf-8') as f:
    f.write(new_content)

print("✅ App.jsx 수정 완료!")
