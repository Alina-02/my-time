import type { Messages } from './es';

export const ko: Messages = {
  locale: 'ko-KR',
  appName: '나의 시간',
  languageName: '한국어',

  days: (n: number) => `${n}일`,
  dur: (ms: number) => {
    const mins = Math.floor(ms / 60000);
    if (ms > 0 && mins === 0) return '1분 미만';
    const h = Math.floor(mins / 60), m = mins % 60;
    if (!h) return `${m}분`;
    return m ? `${h}시간 ${m}분` : `${h}시간`;
  },
  weekdayInitials: ['월', '화', '수', '목', '금', '토', '일'],
  monthInitials: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],

  activities: { dance: '댄스', korean: '한국어', read: '독서' },
  tasks: {
    puente: '브릿지', pino: '물구나무', split: '다리 찢기', giros: '턴',
    pierna: '다리 들어올리기', control: '바디 컨트롤', impro: '즉흥', coreos: '안무',
  },

  tabs: { timers: '타이머', tasks: '할 일', stats: '통계' },
  today: '오늘',
  yesterday: '어제',
  keepStreak: '오늘 해야 연속 기록이 이어져요',

  timers: {
    morning: '좋은 아침이에요 ☕',
    afternoon: '좋은 오후예요 🍵',
    night: '좋은 밤 보내세요 🌙',
    running: (clock: string) => `진행 중 · ${clock}`,
    tapToStart: '눌러서 시작',
    start: (name: string) => `${name} 시작`,
    stop: (name: string) => `${name} 정지`,
    todayTotal: '오늘 합계:',
  },

  confirm: {
    question: '시간이 맞나요?',
    minus5: '5분 빼기',
    plus5: '5분 더하기',
    hours: '시간',
    minutes: '분',
    h: '시간',
    min: '분',
    discard: '버리기',
    save: '저장',
    discardConfirm: '이 기록을 버릴까요? 저장되지 않아요.',
    saved: (name: string, dur: string) => `${name}: ${dur} 저장됨`,
    undo: '실행 취소',
  },

  tasksScreen: {
    script: '연습할 시간 🩰',
    prevDay: '이전 날',
    nextDay: '다음 날',
    progress: (n: number, total: number) => `${n} / ${total}`,
    complete: '오늘 다 했어요! 🎉',
    letsGo: '시작해 볼까요!',
    left: (n: number) => `${n}개 남았어요`,
    streak: (days: string) => `🔥 ${days} 연속으로 할 일을 했어요`,
    noStreak: '할 일을 체크해서 연속 기록을 시작하세요',
  },

  stats: {
    script: '조금씩 꾸준히 ✍️',
    week: '주',
    month: '월',
    year: '년',
    prev: '이전 기간',
    next: '다음 기간',
    total: '합계',
    dailyAvg: '하루 평균',
    empty: '이 기간에는 기록이 없어요',
    tapBar: '막대를 누르면 자세히 볼 수 있어요',
    noRecords: '기록 없음',
    fullDays: '모두 한 날',
    avgOf: (avg: string, total: number) => `${avg} / ${total}`,
    ofDays: (total: number) => `/ ${total}일`,
    calendar: '캘린더',
    all: '전체',
    currentStreak: '현재 연속',
    bestStreak: '최고 연속',
    daysYear: '1년간 활동일',
    less: '적음',
    more: '많음',
    tapDay: '날짜를 누르면 자세히 볼 수 있어요',
    noTasks: '할 일 없음',
    done: '완료',
    notDone: '안 함',
    nothing: '없음',
    language: '언어',
    export: '백업 내보내기',
    import: '백업 가져오기',
    importConfirm: '현재 데이터가 백업 데이터로 바뀌어요. 계속할까요?',
    importInvalid: '올바른 백업 파일이 아니에요.',
  },

  widget: {
    start: '시작', stop: '정지', today: '오늘', running: '진행 중',
    tasksTitle: '오늘의 할 일', streaksTitle: '연속 기록', tasksRow: '할 일', todayLeft: '오늘 아직',
    durM: '{m}분', durH: '{h}시간', durHM: '{h}시간 {m}분',
  },

  saveError: '이 기기에 데이터를 저장하지 못했어요.',
};
