# HAUA Lab 홈페이지 (GitHub Pages)

기존 Google Sites(https://sites.google.com/view/haue-a-lab) 의 디자인·내용·사진을 그대로 옮긴 사이트입니다.
GitHub Pages가 무료로 호스팅합니다.

---

## 1. 처음 한 번만: 사이트 올리기

사진이 약 820장이라 GitHub 웹사이트의 끌어다 놓기(한 번에 100개 제한)보다 **GitHub Desktop**이 편합니다.

1. GitHub에서 **New repository** → 이름 `아이디.github.io` (예: `haua-lab.github.io`) → **Public** → Create.
2. [GitHub Desktop](https://desktop.github.com)을 설치하고 로그인 → **File → Clone repository**로 방금 만든 저장소를 내 컴퓨터에 받습니다.
3. 받은 폴더 안에 이 폴더의 내용(파일·폴더 전부)을 복사해 넣습니다.
4. GitHub Desktop 왼쪽 아래 Summary에 "첫 업로드"라고 쓰고 **Commit to main** → 위쪽 **Push origin**.
5. 저장소 **Settings → Pages** → Source: **Deploy from a branch**, Branch: **main / (root)** → Save.
6. 2~3분 뒤 `https://아이디.github.io` 로 접속합니다.

> 저장소 이름을 `아이디.github.io`가 아닌 다른 이름으로 만들면 `_config.yml`의 `baseurl`을 `"/저장소이름"`으로 바꿔야 합니다.
> (이 경우 메인 화면 소개 아래의 Professor | Research … 링크는 `_data/home.yml`에서 주소 앞에 `/저장소이름`을 붙여 주세요.)

---

## 관리자 화면 (Pages CMS) — 파일을 직접 열지 않고 폼으로 고치기

1. https://app.pagescms.org 접속 → **Sign in with GitHub** (사이트 저장소를 가진 GitHub 계정).
2. 처음 한 번 Pages CMS가 저장소 접근 권한을 묻습니다 → 이 저장소(`jyhonglab.github.io`)를 허용합니다.
3. 저장소를 고르면 왼쪽에 **News, Publications, Album, Seminars, Members, Projects, Essays …** 메뉴가 나옵니다.
4. 항목을 고치거나 **Add an entry / +** 로 추가 → 오른쪽 위 **Save** → 1~2분 뒤 사이트에 반영됩니다.
   - 새 소식·논문·사진은 목록 **맨 위**로 끌어올려(⋮⋮ 손잡이) 두세요. 사이트는 목록 순서대로 보여 줍니다.
   - 사진 칸을 누르면 `images/` 폴더가 열리고, 거기서 바로 업로드할 수 있습니다.
   - 글 안의 `<i>..</i>`, `<b>..</b>`, `<a href="..">DOI</a>`는 그대로 두면 됩니다.
5. 학생에게 편집을 맡기려면: GitHub 저장소 **Settings → Collaborators → Add people**로 학생 GitHub 계정을 초대 → 학생도 1번부터 똑같이 하면 됩니다.

메뉴 구성(어떤 칸이 나오는지)은 저장소 맨 위의 `.pages.yml` 파일에서 정합니다.
잘못 저장했을 때는 GitHub 저장소의 **Commits(기록)**에서 이전 상태를 확인·되돌릴 수 있습니다.

---

## 2. 내용 고치기

내용은 모두 **`_data` 폴더의 `.yml` 파일**에 있습니다. 디자인 파일은 건드리지 않아도 됩니다.

**방법:** GitHub 웹에서 파일 열기 → 연필(✏️) → 수정 → **Commit changes** → 1~2분 뒤 반영
(사진을 많이 올릴 때는 GitHub Desktop에서 폴더에 넣고 Commit → Push)

| 페이지 | 파일 | 사진 폴더 |
|---|---|---|
| Home (상단 사진·로고·최근 논문·세미나) | `_data/home.yml` | `images/home/` |
| Professor | `_data/professor.yml` | `images/professor/` |
| Members | `_data/members.yml` | `images/members/` |
| Research | `_data/research.yml` | `images/research/` |
| Projects | `_data/projects.yml` | – |
| Publications | `_data/publications.yml`, `_data/keywords.yml` | `images/publications/` |
| News | `_data/news.yml` | `images/news/연도/` |
| Album | `_data/album.yml` | `images/album/연도/` |
| Seminars | `_data/seminars.yml` | `images/seminars/` |
| Teaching | `_data/teaching.yml` | – |
| Contact | `_data/contact.yml` | – |
| Essays (제목을 누르면 본문이 펼쳐짐) | `_essays/` 폴더 (글 1편 = 파일 1개) | – |
| 왼쪽 메뉴 | `_data/navigation.yml` | – |

### 예시 ① 논문 추가 (`_data/publications.yml`)
해당 구역(int-journals = SCI, korean-journals = KCI, proceedings = 학술대회, books-and-chapters = 저서)의 연도 아래 `items:` **맨 위**에 한 줄을 넣습니다.
끝의 `<a href="https://doi.org/...">DOI</a>`는 화면에서 논문 아래 **DOI 버튼**으로 바뀝니다. DOI가 없으면 `<a href="주소">Link</a>`로 쓰면 **Link 버튼**이 됩니다.
```yaml
    - year: 2027
      items:
      - text: 'G.H. Kim, J.Y. Hong†, 논문 제목, <i>Applied Acoustics</i>, Vol. 260, 111700, Mar./2027. (SCIE). <a href="https://doi.org/10.1016/j.apacoust.2027.111700">DOI</a>'
```
새 논문은 연도별 논문 수 그래프, 편수, 검색, 키워드 지도에 자동으로 반영됩니다.
메인 화면의 **Recent News**와 **Seminar Series**는 `news.yml`, `seminars.yml`에서 최신 항목을 자동으로 가져옵니다(따로 고칠 필요 없음).
메인 화면 "Recent Publications"(화살표로 넘기는 캐로셀)에도 띄우려면 `_data/home.yml`의 `publications:` 맨 위에 그림과 함께 추가합니다.
```yaml
publications:
- image: /images/home/pub-new.png
  text: 'Kim et al., 논문 제목, <i>Applied Acoustics</i>, 2027. (SCIE). <a href="https://doi.org/...">Link</a>'
```

### Publications
- 맨 위 SCI / KCI / Proceedings / Books 버튼을 누르면 아래 목록의 해당 구역으로 이동합니다.
- SCI·KCI·Proceedings는 연도마다 1번부터 번호가 붙습니다. 논문 아래에는 **DOI(또는 Link) 버튼**과 키워드가, 저서에는 **표지 보기** 버튼이 있습니다.
- **Analysis & Search** 버튼을 누르면 숨겨진 영역이 펼쳐집니다.
  - 연도별 논문 수 막대그래프 — 전체 또는 SCI·KCI·Proceedings·Books 중 하나만 골라 볼 수 있습니다.
  - Keyword Map — 연구 주제끼리의 연결 지도입니다. 원은 주제(크기 = 논문 수), 선은 같은 논문에 함께 다뤄진 주제(2편 이상)입니다. 원을 누르면 그 주제의 논문만 목록에 남습니다.
  - Search — 제목·저자·저널·키워드 검색, 구분·연도·연구 주제로 거르기. 다시 접으면 검색 조건이 지워지고 전체 목록으로 돌아갑니다.
  - 목록의 초록색 연구 주제 키워드를 눌러도 영역이 펼쳐지면서 그 주제로 걸러집니다.
- 키워드는 `_data/keywords.yml`의 단어 목록(`match`)이 논문 제목·저널명에 들어 있으면 **자동으로** 붙습니다. `type: topic`은 연구 주제(지도·검색에 사용), `type: method`는 분석 방법(논문 아래 표시만)입니다.
- 자동으로 안 잡히는 키워드는 논문에 직접 달 수 있습니다. `publications.yml`에서 그 논문 한 줄을 아래처럼 두 줄로 바꾸면 됩니다.
```yaml
      - text: 'G.H. Kim, J.Y. Hong†, 논문 제목, <i>Applied Acoustics</i>, ...'
        keywords: [Sound masking, Field survey & soundwalk]
```
- 저서 표지는 `images/publications/`에 올리고, books-and-chapters 의 해당 항목에 `image: /images/publications/파일이름.jpg` 를 적습니다.

### 예시 ② 소식 추가 (`_data/news.yml`)
사진을 `images/news/2027/`에 올린 뒤, 해당 연도 `items:` 맨 위에 추가합니다. 사진이 여러 장이면 자동으로 슬라이드가 됩니다.
```yaml
- year: 2027
  items:
  - title: 2027년 OO 학술대회 참석 (2027.05.20)
    images:
    - /images/news/2027/icsv-1.jpg
    - /images/news/2027/icsv-2.jpg
    text:
    - 한국어 설명
    en:
    - English description
```

### 예시 ③ 앨범 사진 추가 (`_data/album.yml`)
```yaml
- year: 2027
  theme: 새 주제
  photos:
  - file: /images/album/2027/2027-001.jpg
    caption: 2027 신년회 (2027.01.05)
```
새 연도를 만들면 `album` 폴더에 `2027.html`도 하나 만들어야 합니다(다른 연도 파일을 복사해 숫자만 바꾸면 됩니다).

---

## 3. 자주 하는 실수
- `.yml` 파일은 **들여쓰기(칸 맞춤)**가 중요합니다. 위아래 항목과 같은 칸에서 시작하세요. Tab 대신 스페이스.
- 글에 `:` 가 들어가면 전체를 `'...'` 로 감싸세요. 글 안에 `'` 가 있으면 `''` 두 번 씁니다.
- 사진 파일 이름은 영문·숫자·하이픈만 쓰세요.
- 반영이 안 되면 저장소 **Actions** 탭에서 빨간 ✗를 확인하세요. 대부분 들여쓰기·따옴표 문제이고, **History**에서 이전 버전으로 되돌릴 수 있습니다.

## 4. 학교 도메인 연결 (선택)
전산원에 CNAME 레코드를 `아이디.github.io`로 요청 → **Settings → Pages → Custom domain**에 입력 → **Enforce HTTPS** 체크.
