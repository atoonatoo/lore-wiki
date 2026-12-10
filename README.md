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
- `/edit` 제목이 비어 있는 새 문서. `/edit/[제목]` 마크다운 편집, 저장, 삭제, 제목 변경.
- `POST /api/docs` 새 문서 저장. `PUT /api/docs/[제목]` 본문 저장과 제목 변경. `DELETE`로 삭제합니다.
- `GET /api/docs?q=` 제목 검색. `GET /api/random` 랜덤 문서.

한글 제목은 링크를 만들 때 `encodeURIComponent`로 한 번 인코딩하고, 페이지 파라미터는 한 번만 디코딩합니다. 제목을 바꿔 저장하면 새 파일을 만든 뒤 이전 파일을 `content/.trash`로 옮깁니다. 다른 문서의 `[[링크]]`는 자동으로 고치지 않습니다.
