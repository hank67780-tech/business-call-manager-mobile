# 비즈니스 콜 매니저 - 모바일 앱

개인 폰의 로컬 데이터베이스에 업무용 고객 정보를 저장하고, 전화 수신 시 자동으로 고객 정보를 팝업으로 표시하는 React Native 모바일 앱입니다.

## 주요 기능

### 1. 고객 정보 관리
- **독립적인 업무용 연락처**: 스마트폰 기본 연락처와 완전히 분리된 앱 전용 DB
- **기본 정보 저장**: 회사명/대표이름, 직급, 연락처
- **CRUD 작업**: 고객 추가, 조회, 수정, 삭제

### 2. 상담 기록 관리
- **일자별 타임라인**: 고객별 상담 내용을 날짜순으로 저장
- **상담 제목 및 내용**: 상담 내용을 상세히 기록
- **빠른 메모 입력**: 통화 후 즉시 상담 기록 추가

### 3. 검색 및 정렬
- **다중 검색**: 고객명, 회사명, 연락처로 검색
- **정렬 옵션**: 최근순 또는 이름순 정렬

### 4. 전화 수신 감지 (개발 예정)
- **자동 감지**: 등록된 번호로 전화 수신 감지
- **팝업 표시**: 고객명, 직급, 최근 상담 내용 자동 표시
- **번호 정규화**: 다양한 전화번호 형식 자동 변환

### 5. 개인 정보 보호
- **로컬 저장**: 모든 데이터는 개인 폰에만 저장
- **외부 공유 없음**: 서버 연동 없음
- **완전 프라이버시**: 개인 연락처와 완전 분리

## 기술 스택

- **프레임워크**: React Native (Expo)
- **데이터베이스**: SQLite (로컬)
- **언어**: TypeScript
- **UI 라이브러리**: React Native 기본 컴포넌트, Expo Icons

## 설치 및 실행

### 사전 요구사항
- Node.js 16 이상
- npm 또는 yarn
- Expo CLI (`npm install -g expo-cli`)

### 설치 방법

```bash
# 프로젝트 디렉토리로 이동
cd business-call-manager-mobile

# 의존성 설치
npm install

# 또는 yarn 사용
yarn install
```

### 실행 방법

#### 개발 서버 시작
```bash
npm start
# 또는
yarn start
```

#### Android에서 실행
```bash
npm run android
# 또는
npx expo start --android
```

#### iOS에서 실행
```bash
npm run ios
# 또는
npx expo start --ios
```

#### 웹 브라우저에서 실행 (테스트용)
```bash
npm run web
# 또는
npx expo start --web
```

## 프로젝트 구조

```
business-call-manager-mobile/
├── app/                          # 앱 화면 및 라우팅
│   ├── _layout.tsx              # 루트 레이아웃
│   ├── index.tsx                # 홈 화면
│   ├── contacts.tsx             # 고객 목록 화면
│   ├── add-contact.tsx          # 고객 추가 화면
│   └── contact-detail/
│       └── [id].tsx             # 고객 상세 화면
├── db/
│   └── database.ts              # SQLite 데이터베이스 관리
├── utils/
│   └── callDetection.ts         # 전화 수신 감지 유틸리티
├── package.json
└── README_KR.md                 # 이 파일
```

## 주요 모듈 설명

### db/database.ts
로컬 SQLite 데이터베이스 관리 모듈

**주요 함수:**
- `initializeDatabase()`: DB 초기화
- `createContact()`: 고객 추가
- `getContactById()`: ID로 고객 조회
- `getContactByPhone()`: 전화번호로 고객 조회
- `getAllContacts()`: 모든 고객 조회
- `searchContacts()`: 고객 검색
- `updateContact()`: 고객 정보 수정
- `deleteContact()`: 고객 삭제
- `createConsultationNote()`: 상담 기록 추가
- `getConsultationNotesByContactId()`: 고객별 상담 기록 조회
- `updateConsultationNote()`: 상담 기록 수정
- `deleteConsultationNote()`: 상담 기록 삭제

### utils/callDetection.ts
전화 수신 감지 및 고객 정보 조회 유틸리티

**주요 함수:**
- `handleIncomingCall()`: 전화 수신 처리
- `handleCallEnded()`: 전화 종료 처리
- `normalizePhoneNumber()`: 전화번호 정규화
- `isValidPhoneNumber()`: 전화번호 유효성 검사
- `formatPhoneNumberForDisplay()`: 전화번호 표시 형식 변환

## 데이터 구조

### Contact (고객)
```typescript
{
  id: number;              // 고유 ID
  accountName: string;     // 회사명 또는 대표이름
  roleTitle: string;       // 직급
  phoneRaw: string;        // 연락처 (010-XXXX-XXXX)
  createdAt: number;       // 생성 시간 (타임스탐프)
  updatedAt: number;       // 수정 시간 (타임스탐프)
}
```

### ConsultationNote (상담 기록)
```typescript
{
  id: number;              // 고유 ID
  contactId: number;       // 고객 ID (외래키)
  title: string;           // 상담 제목
  content: string;         // 상담 내용
  noteDate: number;        // 상담 날짜 (타임스탐프)
  createdAt: number;       // 생성 시간 (타임스탐프)
  updatedAt: number;       // 수정 시간 (타임스탐프)
}
```

## 사용 가이드

### 1. 고객 추가
1. 홈 화면에서 "고객 추가" 버튼 클릭
2. 회사명/대표이름, 직급, 연락처 입력
3. "고객 추가" 버튼 클릭

### 2. 고객 목록 확인
1. 홈 화면에서 "고객 목록" 클릭
2. 검색 또는 정렬 기능 사용
3. 고객 클릭하여 상세 정보 확인

### 3. 상담 기록 추가
1. 고객 상세 화면에서 "상담 기록" 섹션의 + 버튼 클릭
2. 상담 제목과 내용 입력
3. "저장" 버튼 클릭

### 4. 고객 정보 수정
1. 고객 상세 화면에서 연필 아이콘 클릭
2. 정보 수정
3. "저장" 버튼 클릭

### 5. 고객 또는 상담 기록 삭제
1. 고객 목록에서 휴지통 아이콘 클릭 (고객 삭제)
2. 또는 고객 상세 화면에서 상담 기록의 휴지통 아이콘 클릭 (상담 기록 삭제)
3. 확인 버튼 클릭

## 향후 개선 사항

- [ ] 전화 수신 감지 완전 구현 (Android 권한 설정)
- [ ] iOS 전화 수신 감지 구현
- [ ] 통화 기록 자동 연동
- [ ] CSV 파일 가져오기/내보내기
- [ ] 고객 태그 및 그룹화
- [ ] 일일/주간 리포트 생성
- [ ] 다크 모드 지원
- [ ] 클라우드 백업 (선택적)

## 주의사항

### Android 권한
전화 수신 감지를 위해 다음 권한이 필요합니다:
- `READ_PHONE_STATE`: 전화 상태 읽기
- `READ_CALL_LOG`: 통화 기록 읽기

### iOS 제약사항
iOS는 Apple의 정책상 제3자 앱이 전화 수신 화면을 완전히 제어할 수 없습니다. 
대신 연락처 식별 기능을 통해 발신자 정보를 표시할 수 있습니다.

## 라이선스

MIT License

## 지원

문제가 발생하거나 기능 요청이 있으시면 이슈를 등록해주세요.

---

**마지막 업데이트**: 2026년 5월 3일
