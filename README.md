# 대동강 물을 판 사람들 · Selling the River

**기술과 신박한 비즈니스 모델의 5천 년**
*Five Thousand Years of Technology and Ingenious Business Models*

봉이 김선달의 대동강 물에서 AI 시대의 결과 과금까지, 사람들이 무엇에 값을 매겼고 돈을 어떻게 받았는지를 따라가는 책의 초고입니다. 8부 24장과 프롤로그·에필로그로 이루어져 있습니다.

- 읽기: GitHub Pages (`index.html`)
- 원고: `manuscript/` (장별 마크다운)
- 집필 가이드: [`WRITING_GUIDE.md`](WRITING_GUIDE.md)
- 다시 만들기: `python3 tools/build.py` (Python `markdown` 패키지 필요)

> 초고입니다. 본문에서 ‘예를 들어’로 시작하는 숫자는 설명을 위한 가정이며, 사실 관계는 출간 전에 다시 확인합니다.

## 원고를 쓰거나 고칠 때

**어느 부분이든 쓰거나 고치기 전에 [`WRITING_GUIDE.md`](WRITING_GUIDE.md)를 처음부터 끝까지 읽는다.** 가장 중요한 규칙은 하나다. 핵심 없는 이야기는 쓰지 않는다. 이야기마다 무엇에 값을 매겼고 돈이 어떤 구조로 들어왔는지를 숫자 예시까지 보여 준다.

1. `WRITING_GUIDE.md`를 읽는다.
2. `manuscript/`의 해당 장을 고친다.
3. 가이드 5절 점검표로 확인한다.
4. `python3 tools/build.py`로 `index.html`을 다시 만든다.
5. 저자 피드백이 새로 나오면 가이드 6절에 기록하고 규칙으로 반영한다.

## 출간 전 공개 댓글

문장을 드래그하거나 길게 눌러 선택하면 ‘댓글 달기’가 나타납니다. 선택한 상태에서 Ctrl+Alt+M 또는 ⌘+Option+M을 눌러도 됩니다. 삽화는 그림을 누르세요. 공개 등록한 댓글은 ‘댓글 보기’에서 읽거나 내보낼 수 있습니다. 사이트 데이터를 지우거나 다른 브라우저로 옮기면 작성자 수정 권한이 사라집니다. 본문이 바뀌어도 등록 당시 인용은 남습니다.

- UI, 문장 선택, 저장소 연결은 각각 tools/notes.html, tools/selection.js, tools/comments.js에서 수정하고 python3 tools/build.py로 반영합니다.
- 댓글은 GitHub 저장소와 분리된 Firestore에 저장합니다. 공개 문서는 notes에, 작성자 확인용 키는 읽기가 금지된 keys에 보관합니다. 댓글을 삭제하면 공개 문서는 삭제되고 재사용 방지용 키 문서는 남습니다.
- 운영자는 Firebase 콘솔에서 notes 문서를 검토하고 부적절한 댓글을 삭제할 수 있습니다. 익명 등록이며 자동 스팸 필터가 없으므로 사용량과 게시물을 확인해 주세요.
- 규칙을 변경했다면 comments 폴더에서 firebase deploy --only firestore:rules --project selling-river-notes 명령으로 배포합니다.
