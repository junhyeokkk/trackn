/**
 * 큐 이름 상수.
 *
 * 클릭 이벤트는 리다이렉트 응답을 막지 않도록 비동기로 처리한다 — 이 프로젝트의 핵심 설계.
 * 실제 producer/processor 와 job 페이로드는 다음 세션(clicks 모듈)에서 추가한다.
 */
export const CLICK_QUEUE = 'click-events';
