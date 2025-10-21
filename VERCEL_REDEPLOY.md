# Vercel 재배포 방법

## 웹에서:
1. Vercel 대시보드
2. 프로젝트 선택
3. Deployments 탭
4. 최신 배포 옆의 "..." 클릭
5. "Redeploy" 클릭
6. "Use existing Build Cache" 체크 해제
7. Redeploy!

## CLI에서:
```bash
vercel --prod --force
```

## Git에서:
```bash
# 작은 변경 후 push
git commit --allow-empty -m "Trigger rebuild"
git push
```
