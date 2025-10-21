# Vercel 배포 가이드

## 🚀 1분만에 배포하기!

### 1. Vercel 가입
https://vercel.com
→ GitHub 계정으로 로그인

### 2. 프로젝트 Push (GitHub에 업로드)
```bash
# Git 초기화
git init
git add .
git commit -m "첫 배포"

# GitHub에 레포지토리 생성 후
git remote add origin https://github.com/your-username/toss-coloring.git
git push -u origin main
```

### 3. Vercel에서 Import
1. Vercel 대시보드 → New Project
2. GitHub 레포지토리 선택
3. Environment Variables 추가:
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
4. Deploy 클릭!

### 4. 완료!
https://your-project.vercel.app
→ 이 주소를 폰에서 접속!

---

## 🔥 장점
✅ HTTPS (보안)
✅ 전세계 어디서나 접속
✅ 자동 배포 (코드 수정 시)
✅ 무료!

---

## 📱 모바일 테스트
배포 URL을 폰에서 열면 끝!
→ 실제 앱처럼 작동함
