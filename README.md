# 로어위키

Next.js(App Router), TypeScript, Tailwind CSS로 만든 개인용 로컬 나무위키입니다. 외부 데이터베이스는 쓰지 않고, 문서는 프로젝트 루트의 `content` 폴더에 `[문서제목].md`로 저장합니다.

## 실행

```bash
npm install
npm run dev
```

개발 서버는 [http://localhost:3000](http://localhost:3000) 입니다. `/`는 `/w/대문`으로 이동합니다.

프로덕션 모드:

```bash
npm run build
npm start
```

서버는 프로젝트 루트에서 실행해야 `content` 경로가 맞습니다.

## 경로

- `/w/[제목]` 문서 보기. 파일이 없으면 새 문서 작성으로 이어집니다.
- `/edit/[제목]` 마크다운 편집, 저장, 삭제.
- `PUT /api/docs/[제목]` 본문 저장. `DELETE`로 삭제합니다.
- `GET /api/docs?q=` 제목 검색. `GET /api/random` 랜덤 문서.

한글 제목은 라우트와 API에서 `encodeURIComponent` / `decodeURIComponent`로 다룹니다.
