# Windows 방화벽 해제 방법

## 방법 1: Vite 개발 서버에 허용 추가

1. Windows 검색 → "방화벽"
2. "Windows Defender 방화벽을 통해 앱 허용"
3. "설정 변경" 클릭
4. "다른 앱 허용" 클릭
5. Node.js 찾아서 추가
6. "개인" 체크박스 체크
7. 확인

## 방법 2: Vite 설정 변경 (더 쉬움!)

vite.config.js 수정:

```javascript
export default {
  server: {
    host: '0.0.0.0', // 모든 네트워크 인터페이스에서 접근 가능
    port: 5173
  }
}
```

서버 재시작:
```bash
npm run dev
```

## 방법 3: 임시로 방화벽 끄기 (테스트용)

주의: 보안 위험! 테스트 후 다시 켜기!

1. Windows 검색 → "방화벽"
2. "Windows Defender 방화벽 켜기/끄기"
3. 개인 네트워크에서만 끄기
4. 테스트 후 다시 켜기!
