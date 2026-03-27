# grocery-app

## 프로젝트 개요

생필품 관리 앱. 편한가계부 수준의 UX 목표.
지출 기록 + 쇼핑 리스트 + 소비 패턴 분석.

## 기술 스택

- Frontend: React Native (Expo SDK 51), TypeScript, expo-router
- 상태관리: Zustand + React Query
- 로컬 DB: WatermelonDB (오프라인 우선)
- Backend: Supabase (PostgreSQL, Auth, Edge Functions)
- 스타일: StyleSheet (외부 UI 라이브러리 미사용)

## 코드 컨벤션

- 컴포넌트: src/components/ (공용), src/screens/ (화면)
- 훅: use 접두사, src/hooks/
- Supabase 쿼리는 항상 React Query 훅으로 래핑
- 에러 처리: try/catch + Zustand 에러 스토어
- 타입: src/types/index.ts에 중앙 관리

## DB 스키마 (Supabase)

### items

- id: uuid PK
- user_id: uuid FK (auth.users)
- name: text
- category_id: uuid FK
- unit: text (개, g, ml 등)
- created_at: timestamptz

### categories

- id: uuid PK
- user_id: uuid FK
- name: text
- color: text

### purchases

- id: uuid PK
- user_id: uuid FK
- item_id: uuid FK
- amount: numeric
- quantity: numeric
- store: text
- purchased_at: date
- created_at: timestamptz

### budgets

- id: uuid PK
- user_id: uuid FK
- category_id: uuid FK (nullable = 전체 예산)
- amount: numeric
- month: date (월의 1일)

## RLS 원칙

모든 테이블: auth.uid() = user_id 조건으로 본인 데이터만 접근

## 주요 화면

- (tabs)/index: 이번 달 내역 리스트
- (tabs)/calendar: 달력 뷰
- (tabs)/stats: 카테고리별 통계
- (tabs)/settings: 설정
- modal/add: 지출 입력 (계산기 패드 방식)
- modal/shopping-list: 쇼핑 리스트
