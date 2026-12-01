/* AI 어시스턴트 슬라이드 챗 — 데모 연출용(정적 시나리오).
   우하단 AI 버튼 → 우측 슬라이드 패널. 추천 질문 칩 → 타이핑 연출 답변 + 근거 미니표
   + 딥링크(실제 이동) + 개선 제안 카드(스스로 진화 연출). 답변 뒤 남은 질문은 후속 칩으로.
   시나리오 우선순위: 페이지 전용 → GNB 카테고리 폴백 → 공통.
   A 키 = 패널 열고 전 시나리오 연속 자동 재생(촬영용), Esc = 닫기.
   실서비스에서는 답변 생성부만 API로 교체. */
(function () {
  var PAGE = (location.pathname.split('/').pop() || 'index.html');
  if (PAGE === 'login.html' || PAGE === 'index.html' || PAGE === '_cap.html') return;
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 공통 폴백 ── */
  var COMMON = [
    { q: '이번 달 실적 요약해줘',
      a: '이번 달 매출은 12,232,412천원으로 전년 동월 대비 +8.2%입니다. 목표 달성률은 95.6%로 4.4%p 미달이지만, 남은 영업일 추세면 월말 근접 달성이 예상됩니다.',
      rows: [['당월 매출', '12,232,412', '+8.2%'], ['목표 달성률', '95.6%', '-4.4%p'], ['미수 잔액', '842,110', '+2건']],
      link: { href: 'dashboard.html', label: '경영 대시보드에서 보기' } },
    { q: '지금 주의할 게 있어?',
      a: '두 가지가 눈에 띕니다. 냉장센터 B 온도가 4.8°C로 상한(5.0°C)에 근접해 21:30경 도달이 예상되고, 부자재 장기 체류 재고가 16%로 안전재고 기준 재조정이 필요합니다.',
      link: { href: 'temperature.html', label: '온습도 현황 보기' } }
  ];

  /* ── GNB 카테고리 폴백 (활성 메뉴 라벨 기준) ── */
  var CAT = {
    '기초정보': [
      { q: '우리 거래처 몇 개나 돼?',
        a: '활성 거래처 128곳입니다. 이번 분기 신규 6곳, 휴면 전환 3곳이며 상위 5곳의 매출 비중은 41.2%입니다.',
        link: { href: 'clients.html', label: '거래처 관리 보기' } },
      { q: '제품 마스터 최근에 바뀐 거 있어?',
        a: '이번 주 변경 4건입니다. 두부 300g 바코드 갱신, 콩물 1L 소비기한 표기 변경이 포함되며, 전 이력은 업데이트 로그에 남아 있습니다.',
        link: { href: 'changelog.html', label: '업데이트 로그 보기' } }
    ],
    '연구소': [
      { q: '진행 중인 배합 실험 있어?',
        a: '시험 배합 3건이 진행 중입니다. R-24(저염 두부)가 관능평가 단계로 가장 앞서 있고, 다음 주 시험 생산 예정입니다.',
        link: { href: 'recipes.html', label: '배합 관리 보기' } },
      { q: '신제품 샘플 요청 어디까지 갔어?',
        a: '샘플 요청 2건 중 1건은 시제품 출고 완료, 1건은 원료 입고 대기입니다. 완료 예상은 이번 주 금요일입니다.',
        link: { href: 'samples.html', label: '샘플 관리 보기' } }
    ],
    '주문': [
      { q: '오늘 주문 얼마나 들어왔어?',
        a: '금일 주문 36건, 총 21,480천원입니다. 어제 같은 시간 대비 +12%이며 급식 채널 증가분입니다.',
        rows: [['금일 주문', '36건', '+12%'], ['금액', '21,480', '급식 증가']],
        link: { href: 'orders.html', label: '주문 목록 보기' } },
      { q: '배송 지연 위험 있어?',
        a: '현재 지연 위험 0건입니다. 수도권 3호차가 상차 대기 중이지만 출발 여유 시간 안에 있습니다.',
        link: { href: 'delivery.html', label: '배송 조회 보기' } }
    ],
    '생산량 확정': [
      { q: '이번 주 확정 물량 몇 %야?',
        a: '주간 계획 대비 96% 확정됐습니다. 금요일 급식분만 재고 확인 후 확정 대기 상태입니다.',
        link: { href: 'confirm.html', label: '생산량 확정 보기' } },
      { q: '확정 후 수정된 건 있어?',
        a: '이번 주 수정 2건입니다. 목요일 두부 300g +1배치, 콩나물 -0.5배치이며 사유는 확정 이력에 기록돼 있습니다.',
        link: { href: 'confirm_history.html', label: '확정 이력 보기' } }
    ],
    '발주': [
      { q: '대두 발주 시점 됐어?',
        a: '현재 소진 속도면 D+6에 안전재고를 하회합니다. 리드타임 5일을 고려하면 내일까지 발주를 권장합니다.',
        rows: [['안전재고 하회', 'D+6', '—'], ['리드타임', '5일', '내일까지 권장']],
        link: { href: 'purchase.html', label: '발주 화면 보기' },
        sug: '대두 발주가 매달 비슷한 시점에 반복됩니다. 발주 시점 위젯을 대시보드에 추가해 드릴까요?',
        w: { lb: '대두 발주 시점', num: 'D-6', meta: '리드타임 5일 · AI 위젯' } },
      { q: '공급사 납기 잘 지켜지고 있어?',
        a: '이번 달 정시 납기율 94%입니다. 지연 2건은 모두 포장 필름 공급사로, 대체 공급사 검토를 제안해 둔 상태입니다.',
        link: { href: 'suppliers.html', label: '공급사 관리 보기' } }
    ],
    '생산': [
      { q: '오늘 생산 진행 어때?',
        a: '두부류 진도율 78%로 정시 마감 예상입니다. 5호 라인 점검 여파로 음료류는 30분 지연 전망입니다.',
        link: { href: 'production.html', label: '생산 현황 보기' } },
      { q: '작업지시 남은 거 있어?',
        a: '금일 작업지시 9건 중 2건이 대기입니다. 원료 해동 완료 후 14시 투입 예정입니다.',
        link: { href: 'workorders.html', label: '작업지시 보기' } }
    ],
    '입출고': [
      { q: '오늘 입출고 현황 알려줘',
        a: '입고 12건, 출고 18건 완료, 출고 대기 3건입니다. 냉장 출고분은 전부 상차가 끝났습니다.',
        link: { href: 'warehouse.html', label: '입출고 현황 보기' } },
      { q: '배차 여유 있어?',
        a: '금일 배차 14건, 냉장 적재율 86.2%입니다. 추가 1건까지는 증차 없이 소화 가능합니다.',
        link: { href: 'dispatch.html', label: '배차 관리 보기' } }
    ],
    '재고': [
      { q: '재고 회전율 어때?',
        a: '월 9.4회로 전월 대비 +0.6 개선됐습니다. 평균 재고일수는 3.2일로 신선 기준 목표(3일)에 근접합니다.',
        link: { href: 'stock_report.html', label: '재고 분석 보기' } },
      { q: '소비기한 임박 재고 있어?',
        a: '7일 내 도래 6건입니다. 가장 급한 건 두부 300g(L-0811) D-3이며, 세 건 모두 우선 출고가 지정돼 있습니다.',
        link: { href: 'expiry.html', label: '소비기한 관리 보기' } }
    ],
    '품질': [
      { q: '이번 주 불량 추이 어때?',
        a: '불량률 1.5%로 전주 대비 -0.2%p입니다. 포장 불량이 가장 많고, 두부 800g 라인 실링 온도 조정 후 감소 추세입니다.',
        link: { href: 'defects.html', label: '불량 관리 보기' } },
      { q: '검사 지연 건 있어?',
        a: '금일 검사 예정 14건 중 지연 1건입니다. 원료 입고 검사(대두 L-0902)가 시료 대기 중이며 완료 예상은 15시입니다.',
        link: { href: 'inspections.html', label: '검사 현황 보기' } }
    ],
    '모니터링': [
      { q: '라인 가동률 어때?',
        a: '전체 가동률 91.2%입니다. 살균기 91.2°C, 냉각 4.8°C로 공정 지표는 기준 범위이고, 5호 라인만 예방 점검으로 정지 상태입니다.',
        link: { href: 'monitoring.html', label: '설비 관제 보기' } },
      { q: '지금 주의할 알람 있어?',
        a: '냉장센터 B 온도가 4.8°C로 상한(5.0°C)에 근접했습니다. 입고 작업의 도어 개폐가 원인이며 이대로면 21:30경 알람이 발생합니다.',
        link: { href: 'temperature.html', label: '온습도 현황 보기' } }
    ],
    '출력물': [
      { q: '거래명세서 양식 어디 있어?',
        a: "서식 관리의 '거래명세서 v3'가 최신입니다. 최근 출력은 오늘 09:12 중앙물류 건입니다.",
        link: { href: 'forms.html', label: '서식 관리 보기' } },
      { q: '이번 달 많이 출력한 문서 뭐야?',
        a: '거래명세서 214건으로 가장 많고, 성적서 96건, 출고증 88건 순입니다.',
        link: { href: 'print_history.html', label: '출력 이력 보기' } }
    ],
    '보고서': [
      COMMON[0],
      { q: '정기 보고서 다음 발송 언제야?',
        a: '주간 경영 요약이 월요일 07:00에 12명에게 발송됩니다. 수신자는 구독 설정에서 바꿀 수 있습니다.',
        link: { href: 'subscriptions.html', label: '구독 설정 보기' } }
    ],
    'BPM': [
      { q: '내 결재 대기 몇 건이야?',
        a: '결재 대기 4건입니다. 가장 오래된 건 발주 승인으로 2일 경과했고, 지연 알림이 내일 발송됩니다.',
        link: { href: 'bpm.html', label: 'BPM 홈 보기' } },
      { q: '개선 제안 반영된 거 있어?',
        a: "이번 달 제안 12건 중 7건이 반영됐습니다. 최근 반영은 '재고 질문 시 소비기한 임박분 함께 표시'입니다.",
        link: { href: 'evolve.html', label: '개선 제안함 보기' } }
    ]
  };

  /* ── 페이지 전용 ── */
  var SCEN = {
    'corp.html': [
      { q: '법인별 달성률 어디가 낮아?',
        a: '8개 법인 중 법인H가 82.4%로 가장 낮고, 법인G 88.7%가 뒤를 잇습니다. 나머지 6개 법인은 90% 이상이며 법인A·B는 목표를 초과 달성했습니다.',
        rows: [['법인H', '82.4%', '-9% 추이'], ['법인G', '88.7%', '-6% 추이'], ['법인A', '104.2%', '+12% 추이']],
        link: { href: 'dashboard.html', label: '경영 대시보드 보기' } },
      { q: '법인H는 왜 떨어졌어?',
        a: '주력이던 급식 계약 2건이 지난달로 종료된 여파입니다. 신규 수주 1건이 다음 달 개시 예정이라 회복이 예상되며, 그 전까지는 온라인 채널 물량으로 일부 보전 중입니다.',
        link: { href: 'sales_report.html', label: '매출 분석 보기' },
        sug: '법인 달성률이 85%를 하회하면 원인 요약을 담당 법인장에게 자동 발송할까요? 이번 달 같은 상황에서 확인이 이틀 늦었습니다.' }
    ],
    'monitoring_live.html': [
      { q: '지금 라인 상태 어때?',
        a: '가동 중 라인 기준 처리량 91,240모, 가동률 83%입니다. 미확인 이상 신호 3건, 금일 누적 정지 7건이며 정지 대부분은 5호 라인 예방 점검입니다.',
        rows: [['처리량', '91,240', '—'], ['가동률', '83%', '점검 1라인 제외'], ['이상 신호', '3건', '미확인']],
        link: { href: 'alarms.html', label: '알람 이력 보기' } },
      { q: '방금 뜬 이상 신호 뭐야?',
        a: '21:04 냉각온도 #2 상한 근접(+6.4°C)입니다. 같은 구간에서 20:41 냉장센터 B 온도 상승 경고가 먼저 있었고, 두 건 모두 입고 도어 개폐와 연동된 패턴입니다. 담당 호출은 아직 안 나갔습니다.',
        link: { href: 'temperature.html', label: '온습도 현황 보기' } }
    ],
    'lots.html': [
      { q: 'L-0812는 어디서 왔어?',
        a: '순두부 350g 로트 L-0812의 이력입니다. 8/10 입고된 대두(M-0788, 국산)를 8/12 06:20 배합·살균해 당일 포장했고, 현재 중앙물류에 1,240모가 남아 있습니다.',
        rows: [['원료', '대두 M-0788', '8/10 입고'], ['생산', '8/12 06:20', '2호 라인'], ['현재고', '1,240모', '중앙물류']],
        link: { href: 'wh_stock.html', label: '창고별 재고 보기' } },
      { q: '이 로트에 문제 생기면 회수 범위는?',
        a: '출고처는 12곳, 출고량 3,860모입니다. 같은 원료(M-0788)를 쓴 형제 로트가 2개 더 있어, 원료 이슈라면 회수 대상은 총 3개 로트 9,140모로 넓어집니다. 출고처 목록은 바로 내려받을 수 있습니다.',
        link: { href: 'goods_out.html', label: '출고 내역 보기' } }
    ],
    'dashboard.html': [
      { q: '이번 달 매출 어때?',
        a: '이번 달 매출은 12,232,412천원, 전년 동월 대비 +8.2%입니다. 목표 대비 95.6%로 4.4%p 미달인데, 원인은 급식 채널 단가 조정입니다. 카드 숫자를 누르면 근거 화면으로 이동합니다.',
        rows: [['당월 매출', '12,232,412', '+8.2%'], ['매출총이익률', '23.4%', '+0.8%p'], ['목표 달성률', '95.6%', '-4.4%p']],
        link: { href: 'sales_report.html', label: '매출 분석으로 이동' } },
      { q: '미수 잔액 늘었네?',
        a: '미수 잔액은 842,110천원으로 전월보다 2건 늘었습니다. 신규 2건 모두 급식 거래처이고 결제 조건 변경 협의 중입니다. 30일 초과 건은 없습니다.',
        link: { href: 'settlement.html', label: '정산 내역 보기' },
        sug: '매주 월요일에 미수 현황을 물어보시네요. 미수 요약 위젯을 대시보드에 추가해 드릴까요?',
        w: { lb: '미수 요약', num: '842,110', meta: '30일 초과 12건 · AI 위젯' } }
    ],
    'sales_report.html': [
      { q: '상위 거래처 집중도 괜찮아?',
        a: '상위 5개 거래처 비중이 41.2%로 전월(43.1%)보다 1.9%p 내려갔습니다. 신규 거래처 매출이 +18.4% 늘며 분산이 진행 중이라 방향은 건강합니다.',
        rows: [['상위 5개 비중', '41.2%', '-1.9%p'], ['신규 거래처 매출', '412,800', '+18.4%']],
        link: { href: 'clients.html', label: '거래처 관리로 이동' } },
      { q: '어느 채널이 크고 있어?',
        a: '온라인 채널이 +3.2%p로 3개월 연속 확대 중입니다. 현재 비중은 대리점 44%, 급식 27%, 온라인 17%, OEM 12%입니다.',
        link: { href: 'dashboard.html', label: '경영 대시보드 보기' } }
    ],
    'pnl.html': [
      { q: '이번 달 이익 흐름 요약해줘',
        a: '매출 12,232,412천원에서 매출원가와 판관비를 거쳐 영업이익까지의 단계는 화면의 단계형 바와 같습니다. 이익률을 가장 많이 깎은 항목은 원재료비(대두 시세 상승분)입니다.',
        link: { href: 'dashboard.html', label: '경영 대시보드 보기' } },
      { q: '판관비 늘어난 이유는?',
        a: '물류비가 배차 증편으로 늘었습니다. 다만 냉장 적재율이 86.2%로 올라 건당 비용은 오히려 내려갔습니다.',
        link: { href: 'dispatch.html', label: '배차 관리 보기' } }
    ],
    'production_report.html': [
      { q: '계획 대비 미달 원인이 뭐야?',
        a: '미달일은 대부분 5호 라인 점검 여파입니다. 점검일(8/12~13) 전후로 두부류 생산이 계획 대비 87.0%까지 내려갔고, 이후 회복했습니다.',
        rows: [['계획 달성', '91.4%', '—'], ['수율', '96.2%', '+0.4%p'], ['불량률', '1.5%', '-0.2%p']],
        link: { href: 'monitoring.html', label: '설비 관제 보기' } },
      { q: '수율은 개선되고 있어?',
        a: '수율은 96.2%로 전월 대비 +0.4%p 개선됐습니다. 두부 800g 라인의 응고 온도 표준화가 반영된 결과로 보입니다.',
        link: { href: 'quality.html', label: '품질 화면 보기' } }
    ],
    'stock_report.html': [
      { q: '소비기한 임박 재고 있어?',
        a: '7일 내 도래가 6건입니다. 가장 급한 건 두부 300g(L-0811) D-3이며, 세 건 모두 우선 출고가 지정돼 있습니다. 31일(월)에 도래가 몰려 있으니 그날 출고 순서를 확인하세요.',
        rows: [['두부 300g L-0811', '제1공장', 'D-3'], ['순두부 350g L-0812', '중앙물류', 'D-4'], ['콩나물 380g L-0815', '냉장센터', 'D-5']],
        link: { href: 'expiry.html', label: '소비기한 관리로 이동' } },
      { q: '장기 체류 재고는?',
        a: '15일 이상 체류가 3.2%로 부자재 라벨류에 집중돼 있습니다. 과다 발주분이라 안전재고 기준 재조정이 필요해 보입니다.',
        link: { href: 'purchase.html', label: '발주 현황 보기' },
        sug: '라벨류 과다 발주가 3개월째 반복됩니다. 안전재고 기준을 실소비 기반으로 재계산해 발주 담당에게 제안할까요?' },
      { q: '임박 재고 목록 엑셀로 뽑아줘', hv: 1,
        a: '소비기한 7일 이내 재고를 임박 순으로 정리해 엑셀 파일로 저장했어요. 다운로드 폴더에서 확인하세요 — 창고 담당자에게 그대로 전달할 수 있습니다.',
        rows: [['두부 300g L-0811', '제1공장', 'D-3'], ['순두부 350g L-0812', '중앙물류', 'D-4'], ['콩나물 380g L-0815', '냉장센터', 'D-5']],
        act: function () {
          dlCsv('소비기한_임박재고', [
            ['제품', '로트', '위치', '소비기한', '수량'],
            ['두부 300g', 'L-0811', '제1공장', 'D-3', '420'],
            ['순두부 350g', 'L-0812', '중앙물류', 'D-4', '1,240'],
            ['콩나물 380g', 'L-0815', '냉장센터', 'D-5', '860']
          ]);
        } }
    ],
    'temperature.html': [
      { q: '냉장센터 B 왜 오르고 있어?',
        a: '20:40부터 상승 추세입니다. 입고 작업으로 도어 개폐가 잦은 것이 원인이며, 이대로면 21:30경 상한 5.0°C에 도달해 알람과 담당 호출이 나갑니다.',
        rows: [['현재', '4.8°C', '상한 5.0°C'], ['추세', '+0.4°C/h', '21:30 도달 예상']],
        link: { href: 'alarms.html', label: '알람 이력 보기' } },
      { q: '센서 상태는 다 정상이야?',
        a: '24기 중 22기 정상 응답입니다. 숙성실 S-14가 60초 이상 지연, 상온 S-22가 무응답으로 점검 요청돼 있습니다.',
        link: { href: 'monitoring.html', label: '설비 관제 보기' } }
    ],
    'alarms.html': [
      { q: '오늘 알람 요약해줘',
        a: '금일 47건 중 미처리 3건입니다. 유형별로는 온도 이탈이 가장 많고, 반복 알람 상위는 냉장센터 B 도어 개폐입니다. 평균 조치 시간은 8.4분입니다.',
        link: { href: 'temperature.html', label: '온습도 현황 보기' } },
      { q: '반복되는 알람 패턴 있어?',
        a: '냉장센터 B 온도 알람이 입고 시간대(20~22시)에 반복됩니다. 이번 주에만 5회 발생해 패턴으로 감지했습니다.',
        link: { href: 'evolve.html', label: '개선 제안함 보기' },
        sug: '입고 시간대(20~22시)에 한해 냉장센터 B의 알람 기준을 +0.3°C 완화하면 불필요한 알람이 주 4회 줄어듭니다. 제안을 등록할까요?' }
    ],
    'dispatch.html': [
      { q: '배차 여유 있어?',
        a: '금일 배차 14건, 냉장 적재율 86.2%입니다. 41/52t 기준 여유가 있어 추가 1건까지는 증차 없이 소화 가능합니다. 냉장 온도는 전 차량 기준치 내입니다.',
        link: { href: 'delivery.html', label: '배송 조회 보기' } },
      { q: '지연 위험 있는 차량은?',
        a: '현재 지연 위험 0건입니다. 수도권 3호차가 상차 대기 중이지만 출발 여유 시간 내에 있습니다.',
        link: { href: 'shipping_mon.html', label: '출하 현황 보기' } }
    ],
    'monitoring.html': [
      { q: '라인 가동률 어때?',
        a: '전체 가동률 91.2%입니다. 살균기 온도 91.2°C, 냉각 4.8°C로 공정 지표는 기준 범위이고, 5호 라인만 예방 점검으로 정지 상태입니다.',
        link: { href: 'monitoring_analytics.html', label: '운영 지표 분석 보기' } },
      { q: '오늘 생산 목표 맞출 수 있어?',
        a: '현재 진도율 기준으로 두부류는 정시 마감, 음료류는 30분 초과가 예상됩니다. 2호 라인 속도를 5% 올리면 정시 마감 범위에 들어옵니다.',
        link: { href: 'production.html', label: '생산 화면 보기' },
        sug: '음료류 지연이 이번 주 3번째입니다. 점검일에는 2호 라인 속도를 자동으로 +5% 배정하도록 계획 규칙을 바꿀까요?' }
    ],
    'inventory.html': [
      { q: '재고 회전율 어때?',
        a: '월 9.4회로 전월 대비 +0.6 개선됐습니다. 평균 재고일수는 3.2일로 신선 기준 목표(3일)에 근접합니다. 창고별로는 수도권 배송거점이 12.3회로 가장 빠릅니다.',
        link: { href: 'stock_report.html', label: '재고 분석으로 이동' } },
      { q: '부족 예상 품목 있어?',
        a: '두부 300g이 현재 소진 속도 기준 D+2 오전에 안전재고를 하회할 것으로 보입니다. 내일 생산 계획에 1배치 추가를 권장합니다.',
        link: { href: 'plan_new.html', label: '생산 계획 등록' } }
    ],
    'orders.html': [
      { q: '이번 주 주문 몰리는 데 있어?',
        a: '금요일 급식 채널 주문이 평주 대비 +18% 많습니다. 대상마트 정기 발주와 겹치는 날이라, 목요일 생산분 선확보를 권장합니다.',
        link: { href: 'confirm.html', label: '생산량 확정 보기' } },
      { q: '미확정 주문 몇 건이야?',
        a: '미확정 7건입니다. 이 중 2건은 재고 기준 즉시 확정 가능하고, 나머지는 금요일 생산분 배정 대기입니다.',
        link: { href: 'client_orders.html', label: '거래처별 주문 보기' } }
    ],
    'evolve.html': [
      { q: '요즘 뭘 개선했어?',
        a: '이번 달 제안 12건 중 7건이 승낙·반영됐습니다. 대표적으로 "재고 질문 시 소비기한 임박분 함께 표시"가 반영돼 관련 재질문이 40% 줄었습니다.',
        link: { href: 'changelog.html', label: '반영 이력 보기' } },
      { q: '대기 중인 제안은 뭐야?',
        a: '4건이 검토 대기입니다. 가장 오래된 건 "월 마감 전 미수 알림 자동화"로, 경리팀 확인만 남아 있습니다.',
        link: { href: 'bpm.html', label: 'BPM에서 보기' } }
    ],
    'quality.html': [
      { q: '이번 주 불량 추이 어때?',
        a: '불량률 1.5%로 전주 대비 -0.2%p입니다. 유형별로는 포장 불량이 가장 많고, 두부 800g 라인 실링 온도 조정 후 감소 추세입니다.',
        link: { href: 'defects.html', label: '불량 관리 보기' } },
      { q: '검사 지연 건 있어?',
        a: '금일 검사 예정 14건 중 지연 1건입니다. 원료 입고 검사(대두 L-0902)가 시료 대기 중이며, 완료 예상은 15시입니다.',
        link: { href: 'inspections.html', label: '검사 현황 보기' } }
    ]
  };

  var qa = SCEN[PAGE] || null;

  /* ── 스타일 ── */
  var css = ''
    + '.swai-fab{position:fixed;right:22px;bottom:22px;z-index:960;width:52px;height:52px;border-radius:50%;border:0;cursor:pointer;'
    + 'background:var(--brand);color:#fff;font:700 15px/1 Pretendard,sans-serif;letter-spacing:.02em;'
    + 'box-shadow:0 10px 28px rgba(0,0,0,.24);transition:transform .25s cubic-bezier(.22,.61,.36,1),background .2s}'
    + '.swai-fab:hover{transform:translateY(-2px) scale(1.05)}'
    + '.swai-fab .dot{position:absolute;top:3px;right:3px;width:10px;height:10px;border-radius:50%;background:var(--pos-fill);border:2px solid #fff}'
    + '.swai-panel{position:fixed;top:0;right:0;bottom:0;z-index:970;width:min(400px,100vw);background:var(--surface);'
    + 'border-left:1px solid var(--g02);box-shadow:-16px 0 48px rgba(0,0,0,.14);display:flex;flex-direction:column;'
    + 'transform:translateX(105%);transition:transform .38s cubic-bezier(.22,.61,.36,1)}'
    + '.swai-panel.on{transform:none}'
    + '.swai-head{display:flex;align-items:center;gap:8px;padding:16px 18px;border-bottom:1px solid var(--g02)}'
    + '.swai-head b{font-size:14px}'
    + '.swai-head .bdg{font-size:10px;font-weight:700;color:var(--brand);background:var(--tint-blue);padding:3px 8px;border-radius:20px}'
    + '.swai-x{margin-left:auto;border:0;background:none;cursor:pointer;color:var(--g05);font-size:16px;padding:4px 6px;border-radius:6px}'
    + '.swai-x:hover{background:var(--g01);color:var(--g08)}'
    + '.swai-body{flex:1;overflow-y:auto;padding:18px 18px 8px;display:flex;flex-direction:column;gap:12px}'
    + '.swai-hello{font-size:12px;color:var(--g08);line-height:1.65;background:var(--g01);border-radius:12px;padding:12px 14px}'
    + '.swai-brief{border:1px solid var(--g02);border-radius:12px;padding:14px;background:var(--surface)}'
    + '.swai-brief .bt{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:var(--ink);margin-bottom:10px}'
    + '.swai-brief .bt .bdg2{font-size:9px;font-weight:700;color:var(--brand);background:var(--tint-blue);padding:2px 7px;border-radius:20px}'
    + '.swai-brief .br{display:flex;gap:8px;font-size:11.5px;line-height:1.6;color:var(--g08);padding:5px 0;cursor:pointer;border-radius:6px}'
    + '.swai-brief .br:hover{background:var(--g01)}'
    + '.swai-brief .br i{width:6px;height:6px;border-radius:50%;margin-top:6px;flex:none}'
    + '.swai-chips{display:flex;flex-wrap:wrap;gap:8px}'
    + '.swai-chips.mini{opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}'
    + '.swai-chips.mini.in{opacity:1;transform:none}'
    + '.swai-chip{border:1px solid var(--g03);background:var(--surface);border-radius:20px;padding:8px 14px;font-size:12px;color:var(--g08);cursor:pointer;transition:all .15s}'
    + '.swai-chip:hover{border-color:var(--brand);color:var(--brand);background:var(--tint-blue)}'
    + '.swai-msg{max-width:86%;font-size:13px;line-height:1.7;border-radius:14px;padding:11px 14px;opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}'
    + '.swai-msg.in{opacity:1;transform:none}'
    + '.swai-msg.u{align-self:flex-end;background:var(--brand);color:#fff;border-bottom-right-radius:4px}'
    + '.swai-msg.a{align-self:flex-start;background:var(--g01);color:var(--ink);border-bottom-left-radius:4px}'
    /* 답변 대기 — 단계 문구(왼쪽)·경과 시간(오른쪽)·답변이 들어올 자리의 막대 3줄 (화면 스켈레톤과 같은 모양) */
    + '.swai-wait{align-self:flex-start;width:270px;max-width:86%;box-sizing:border-box;background:var(--g01);border-radius:14px;border-bottom-left-radius:4px;padding:12px 14px}'
    + '.swai-wait .hd{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;font-size:12px;line-height:1.5;color:var(--g08)}'
    + '.swai-wait .sec{flex:none;font-size:11px;color:var(--g05);white-space:nowrap;font-variant-numeric:tabular-nums}'
    + '.swai-wait .ln{display:flex;flex-direction:column;gap:8px;margin-top:10px;padding-bottom:2px}'
    + '.swai-wait .ln i,.swai-brief .skl b{display:block;height:9px;border-radius:2px;animation:swaiw 2s linear infinite;'
    + 'background:linear-gradient(100deg,color-mix(in srgb,var(--ink) 10%,transparent) 38%,color-mix(in srgb,var(--ink) 4%,transparent) 50%,color-mix(in srgb,var(--ink) 10%,transparent) 62%) 0 0/200% 100%}'
    + '.swai-wait .ln i:nth-child(2){width:86%}.swai-wait .ln i:nth-child(3){width:58%}'
    + '.swai-brief .br.sk{cursor:default}.swai-brief .br.sk:hover{background:none}.swai-brief .br.sk>i{background:var(--g03)}'
    + '.swai-brief .skl{flex:1;display:flex;flex-direction:column;gap:8px;padding:5px 0}.swai-brief .skl b:last-child{width:62%}'
    + '@keyframes swaiw{from{background-position:100% 0}to{background-position:-100% 0}}'
    + '@media (prefers-reduced-motion:reduce){.swai-wait .ln i,.swai-brief .skl b{animation:none}}'
    + '.swai-tbl{align-self:flex-start;width:86%;border:1px solid var(--g02);border-radius:10px;overflow:hidden;font-size:11.5px;'
    + 'opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}'
    + '.swai-tbl.in{opacity:1;transform:none}'
    + '.swai-tbl .r{display:flex;padding:8px 12px;border-top:1px solid var(--g02);background:var(--surface)}'
    + '.swai-tbl .r:first-child{border-top:0;background:var(--g01);font-weight:600}'
    + '.swai-tbl .r span{flex:1}.swai-tbl .r span:last-child{text-align:right;color:var(--g08)}'
    + '.swai-link{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--brand);'
    + 'border:1px solid var(--brand);border-radius:8px;padding:8px 14px;text-decoration:none;opacity:0;transform:translateY(8px);transition:all .35s}'
    + '.swai-link.in{opacity:1;transform:none}'
    + '.swai-link:hover{background:var(--tint-blue)}'
    + '.swai-link svg{width:12px;height:12px}'
    + '.swai-sug{align-self:flex-start;width:86%;background:var(--tint-blue);border:1px solid var(--brand);border-radius:12px;padding:12px 14px;'
    + 'opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}'
    + '.swai-sug.in{opacity:1;transform:none}'
    + '.swai-sug .tt{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:var(--brand);margin-bottom:6px}'
    + '.swai-sug .tt i{width:6px;height:6px;border-radius:50%;background:var(--brand)}'
    + '.swai-sug p{font-size:12px;line-height:1.65;color:var(--ink);margin:0 0 10px}'
    + '.swai-sug .acts{display:flex;gap:8px}'
    + '.swai-sug .ok{border:0;border-radius:8px;background:var(--brand);color:#fff;font:600 12px Pretendard,sans-serif;padding:7px 14px;cursor:pointer}'
    + '.swai-sug .no{border:0;border-radius:8px;background:none;color:var(--g08);font:400 12px Pretendard,sans-serif;padding:7px 10px;cursor:pointer}'
    + '.swai-sug .doneline{font-size:12px;font-weight:600;color:var(--pos)}'
    + '.swai-foot{border-top:1px solid var(--g02);padding:12px 14px;display:flex;gap:8px}'
    + '.swai-in{flex:1;border:1px solid var(--g03);border-radius:10px;padding:10px 12px;font:400 13px Pretendard,sans-serif;color:var(--ink);background:var(--surface)}'
    + '.swai-in:focus{outline:none;border-color:var(--brand)}'
    + '.swai-send{border:0;border-radius:10px;background:var(--brand);color:#fff;font:600 13px Pretendard,sans-serif;padding:0 16px;cursor:pointer}'
    + '.swai-note{font-size:10px;color:var(--g05);padding:0 18px 10px;text-align:center}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  /* ── DOM ── */
  var fab = document.createElement('button');
  fab.className = 'swai-fab';
  fab.type = 'button';
  fab.innerHTML = 'AI<span class="dot"></span>';
  fab.title = 'AI 어시스턴트 (A)';

  var panel = document.createElement('div');
  panel.className = 'swai-panel';
  panel.innerHTML = ''
    + '<div class="swai-head"><b>AI 어시스턴트</b>'
    + '<button class="swai-x" type="button" aria-label="닫기">✕</button></div>'
    + '<div class="swai-body"></div>'
    + '<div class="swai-foot"><input class="swai-in" placeholder="무엇이든 물어보세요"><button class="swai-send" type="button">전송</button></div>'
    + '<p class="swai-note">답변은 사내 데이터 기준이며, 확정 전 원장 화면에서 최종 확인하세요</p>';

  function resolveQa() {
    if (qa) return;
    var on = document.querySelector('.gnb nav a.on');
    var cat = on ? on.textContent.trim() : '';
    qa = (CAT[cat] || COMMON).slice();
  }
  function pageTitle() {
    var h = document.querySelector('.page-head h1');
    return h ? h.textContent.trim() : document.title.split('·')[0].trim();
  }

  var played = {};
  function chipsRow(mini) {
    var chips = document.createElement('div');
    chips.className = 'swai-chips' + (mini ? ' mini' : '');
    var n = 0;
    qa.forEach(function (s, i) {
      if (mini && played[i]) return;
      var c = document.createElement('button');
      c.className = 'swai-chip';
      c.type = 'button';
      c.textContent = s.q;
      c.addEventListener('click', function () { chips.remove(); play(i); });
      chips.appendChild(c);
      n++;
    });
    return n ? chips : null;
  }

  function mount() {
    document.body.appendChild(panel);
    resolveQa();
    var body = panel.querySelector('.swai-body');
    /* 오늘의 브리핑 — 패널 첫 진입 시 최상단 */
    var brief = document.createElement('div');
    brief.className = 'swai-brief';
    var _d = new Date(), _wd = ['일','월','화','수','목','금','토'][_d.getDay()];
    brief.innerHTML = '<div class="bt">오늘의 브리핑 — ' + (_d.getMonth()+1) + '/' + _d.getDate() + '(' + _wd + ')<span class="bdg2">AI</span></div>';
    var BRIEF = [['var(--pos-fill)', '어제 매출 6,138천원 — 일 목표 104.5% 달성, 당월 누적 95.6%', 'dashboard.html'],
     ['var(--orange)', '냉장센터 B 온도 상승 추세 — 21:30 상한 도달 예상', 'temperature.html'],
     ['var(--neg)', '소비기한 D-3 1건(두부 300g) 우선 출고 지정 · 발주 승인 2일째 대기', 'expiry.html']
    ];
    function briefRows() {
      brief.querySelectorAll('.br').forEach(function (x) { x.remove(); });
      BRIEF.forEach(function (r) {
        var d = document.createElement('div');
        d.className = 'br';
        d.innerHTML = '<i style="background:' + r[0] + '"></i><span>' + r[1] + '</span>';
        d.addEventListener('click', function () { location.href = r[2]; });
        brief.appendChild(d);
      });
    }
    /* 패널이 붙는 과정 — 브리핑은 막대로 먼저 자리를 잡고 0.9초 뒤 내용이 들어온다 */
    if (REDUCE) briefRows();
    else {
      BRIEF.forEach(function () {
        var d = document.createElement('div');
        d.className = 'br sk';
        d.innerHTML = '<i></i><span class="skl"><b></b><b></b></span>';
        brief.appendChild(d);
      });
      setTimeout(briefRows, 900);
    }
    body.appendChild(brief);
    var hello = document.createElement('div');
    hello.className = 'swai-hello';
    hello.textContent = '안녕하세요, 지금 「' + pageTitle() + '」 화면을 보고 계시네요. 데이터를 근거로 답하는 AI 어시스턴트입니다. 아래 질문을 눌러 보세요.';
    body.appendChild(hello);
    var chips = chipsRow(false);
    if (chips) body.appendChild(chips);
  }

  var busy = false;
  function scrollEnd() {
    var body = panel.querySelector('.swai-body');
    body.scrollTop = body.scrollHeight;
  }
  function addIn(el) {
    panel.querySelector('.swai-body').appendChild(el);
    void el.getBoundingClientRect();
    el.classList.add('in');
    scrollEnd();
  }

  /* ── 질의 복잡도별 로딩 시간 — 여러 테이블을 조회하는 질의는 더 오래 생각한다 ── */
  var HEAVY_RE = /요약|원인|왜|회수|추적|어디서\s*왔|법인|통합|비교|시뮬|패턴|흐름|엑셀|뽑아/;
  function isHeavy(s) { return !!(s && (s.hv || HEAVY_RE.test(s.q || ''))); }
  function thinkMs(s) {
    if (REDUCE) return 400;
    var t = 620 + Math.random() * 380;                 /* 단순 조회: 0.6~1.0초 */
    if (s && s.rows) t += 260 + s.rows.length * 130;   /* 근거표 = 테이블 조회 */
    if (isHeavy(s)) t += 800 + Math.random() * 700;    /* 멀티 테이블: +0.8~1.5초 */
    return Math.min(t, 3300);
  }

  /* ── CSV(엑셀) 다운로드 — BOM 포함이라 엑셀에서 한글 정상 ── */
  function dlCsv(name, rows) {
    var csv = '﻿' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\n');
    var d = new Date(), ymd = d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = name + '_' + ymd + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }

  function play(i, userText, thenCb) {
    if (busy) return;
    busy = true;
    panel.querySelectorAll('.swai-chips.mini').forEach(function (m) { m.remove(); });
    /* i가 숫자면 현재 화면 시나리오, 객체면 통합 검색 결과·안내 멘트 */
    var s = (typeof i === 'object') ? i : qa[i];
    if (typeof i !== 'object') played[i] = true;
    var u = document.createElement('div');
    u.className = 'swai-msg u';
    u.textContent = userText || s.q;
    addIn(u);

    var think = document.createElement('div');
    think.className = 'swai-wait';
    think.setAttribute('role', 'status');
    var heavy = isHeavy(s), total = thinkMs(s), t0w = Date.now();
    think.innerHTML = '<div class="hd"><span class="st">질문을 해석하고 있어요</span><span class="sec">0초</span></div>'
      + '<div class="ln" aria-hidden="true"><i></i><i></i><i></i></div>';
    setTimeout(function () { panel.querySelector('.swai-body').appendChild(think); scrollEnd(); }, 350);
    /* 단계 문구 — 0.7초부터 조회, 끝나기 0.6초 전부터 정리. 짧은 질문은 앞 단계만 지나간다 */
    var wiv = setInterval(function () {
      var e = Date.now() - t0w;
      think.querySelector('.st').textContent = e > Math.max(1500, total - 600) ? '결과를 정리하고 있어요'
        : e > 700 ? (heavy ? '여러 테이블을 조회하고 있어요' : '데이터를 조회하고 있어요') : '질문을 해석하고 있어요';
      think.querySelector('.sec').textContent = Math.floor(e / 1000) + '초';
    }, 100);

    setTimeout(function () {
      clearInterval(wiv);
      think.remove();
      if (!s.a) {                 /* 빈 답변 — 말풍선 없이 추천 칩만 다시 */
        busy = false;
        var mini0 = chipsRow(true);
        if (mini0) addIn(mini0);
        if (thenCb) thenCb();
        return;
      }
      var a = document.createElement('div');
      a.className = 'swai-msg a';
      addIn(a);
      var txt = s.a;
      if (REDUCE) { a.textContent = txt; after(); return; }
      /* 경과 시간 기반 — 백그라운드 탭 타이머 스로틀에도 총 시간 고정(최대 2초) */
      var t0 = Date.now(), DUR = Math.min(2000, txt.length * 14);
      var iv = setInterval(function () {
        var p = Math.min(1, (Date.now() - t0) / DUR);
        a.textContent = txt.slice(0, Math.ceil(txt.length * p));
        scrollEnd();
        if (p >= 1) { clearInterval(iv); after(); }
      }, 30);
      function after() {
        if (s.act) { try { s.act(); } catch (e) {} }
        var wait = 250;
        if (s.rows) {
          setTimeout(function () {
            var t = document.createElement('div');
            t.className = 'swai-tbl';
            t.innerHTML = s.rows.map(function (r) {
              return '<div class="r">' + r.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>';
            }).join('');
            addIn(t);
          }, wait);
          wait += 300;
        }
        if (s.link) {
          setTimeout(function () {
            var l = document.createElement('a');
            l.className = 'swai-link';
            l.href = s.link.href;
            l.innerHTML = s.link.label
              + '<svg viewBox="0 0 12 12" fill="none"><path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            addIn(l);
          }, wait);
          wait += 300;
        }
        if (s.sug) {
          setTimeout(function () {
            var g = document.createElement('div');
            g.className = 'swai-sug';
            g.innerHTML = '<div class="tt"><i></i>개선 제안</div><p>' + s.sug + '</p>'
              + '<div class="acts"><button class="ok" type="button">반영하기</button><button class="no" type="button">나중에</button></div>';
            g.querySelector('.ok').addEventListener('click', function () {
              var done = '✓ 개선 제안함에 등록했습니다 — 승낙되면 다음 답변부터 반영됩니다';
              /* 위젯형 제안: 대시보드에 실제 카드 추가 (localStorage) */
              if (s.w) {
                try {
                  var ws = JSON.parse(localStorage.getItem('sw_widgets') || '[]');
                  if (!ws.some(function (x) { return x.lb === s.w.lb; })) {
                    ws.push(s.w);
                    localStorage.setItem('sw_widgets', JSON.stringify(ws));
                  }
                  done = '✓ 대시보드에 위젯을 추가했습니다 — 경영 대시보드 상단에서 확인하세요';
                  if (window.swdemo && window.swdemo.renderWidgets) window.swdemo.renderWidgets();
                } catch (e) {}
              }
              g.querySelector('.acts').innerHTML = '<span class="doneline">' + done + '</span>';
              scrollEnd();
            });
            g.querySelector('.no').addEventListener('click', function () { g.remove(); });
            addIn(g);
          }, wait);
          wait += 350;
        }
        setTimeout(function () {
          busy = false;
          /* 남은 질문 후속 칩 */
          var mini = chipsRow(true);
          if (mini) addIn(mini);
          if (thenCb) thenCb();
        }, wait + 300);
      }
    }, total);
  }

  function open() {
    if (!panel.parentNode) mount();
    panel.classList.add('on');
  }
  function close() { panel.classList.remove('on'); }
  function toggle() { panel.classList.contains('on') ? close() : open(); }

  fab.addEventListener('click', toggle);

  document.addEventListener('DOMContentLoaded', function () {
    document.body.appendChild(fab);
  });
  if (document.readyState !== 'loading') document.body.appendChild(fab);

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.swai-x')) close();
    if (e.target.closest && e.target.closest('.swai-send')) sendFree();
  });

  /* A키 = 전 시나리오 연속 자동 재생 (촬영용) */
  function autoRun(i) {
    if (i >= qa.length) return;
    play(i, null, function () {
      setTimeout(function () { autoRun(i + 1); }, 1100);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (/input|textarea|select/i.test(e.target.tagName)) {
      if (e.key === 'Enter' && e.target.classList.contains('swai-in')) sendFree();
      return;
    }
    if (e.key === 'a' || e.key === 'A') {
      open();
      if (!panel.dataset.auto) { panel.dataset.auto = '1'; setTimeout(function () { autoRun(0); }, 700); }
    }
    if (e.key === 'Escape') close();
  });

  /* ⌘K 팔레트 연동 — 질문형 입력을 챗으로 넘김 */
  window.swai = {
    open: open,
    ask: function (text) {
      open();
      setTimeout(function () {
        var inp = panel.querySelector('.swai-in');
        inp.value = text || '';
        sendFree();
      }, 450);
    }
  };

  /* 통합 검색 풀 — 전 화면 전용 + 카테고리 + 공통 시나리오 (질문 중복 제거) */
  var ALL = null;
  function allScen() {
    if (ALL) return ALL;
    ALL = [];
    var seen = {};
    function add(s) { if (!seen[s.q]) { seen[s.q] = 1; ALL.push(s); } }
    Object.keys(SCEN).forEach(function (k) { SCEN[k].forEach(add); });
    Object.keys(CAT).forEach(function (k) { CAT[k].forEach(add); });
    COMMON.forEach(add);
    return ALL;
  }
  var STOP = { '어때': 1, '있어': 1, '뭐야': 1, '알려줘': 1, '해줘': 1, '보여줘': 1, '요약해줘': 1,
    '지금': 1, '오늘': 1, '이번': 1, '어디': 1, '얼마나': 1, '괜찮아': 1, '되고': 1, '했어': 1 };
  function scoreOf(s, v) {
    var sc = 0;
    v.split(/\s+/).forEach(function (w) {
      w = w.replace(/[?.!,]+$/, '');
      if (w.length < 2 || STOP[w]) return;
      if (s.q.indexOf(w) > -1) sc += 2;
      else if (s.a && s.a.indexOf(w) > -1) sc += 1;
    });
    return sc;
  }

  /* ── 액션 인텐트: 자연어 필터 · What-if · 보고서 초안 ── */
  var FILTER_KW = ['미달', '지연', '경고', '긴급', '임박', '미확정', '안읽음', '미조치', '대기', '반려', '점검'];
  function intents(v) {
    /* 필터 해제 */
    if (/전체\s*보기|되돌려|필터\s*해제/.test(v)) {
      var hid = document.querySelectorAll('tr[data-swai-hide]');
      if (!hid.length) return null;
      return { q: v, a: '필터를 해제하고 전체 행을 다시 표시했어요.',
        act: function () { hid.forEach(function (r) { r.style.display = ''; r.removeAttribute('data-swai-hide'); }); } };
    }
    /* 자연어 필터: "~만 보여줘 / 골라줘 / 추려줘" */
    if (/만\s*(보여|남겨)|골라|추려|필터/.test(v)) {
      var kw = null;
      FILTER_KW.forEach(function (k) { if (!kw && v.indexOf(k) > -1) kw = k; });
      if (kw) {
        var rows = [].slice.call(document.querySelectorAll('table.grid tr')).slice(1);
        if (rows.length) {
          return { q: v, a: '표에서 "' + kw + '" 항목만 남겼어요. "전체 보기"라고 입력하면 되돌립니다.',
            act: function () {
              rows.forEach(function (r) {
                if (r.textContent.indexOf(kw) === -1) { r.style.display = 'none'; r.setAttribute('data-swai-hide', '1'); }
              });
            } };
        }
      }
    }
    /* What-if: "3% 올리면/내리면" */
    var m = v.match(/([\d.]+)\s*%/);
    if (m && /(올리|늘리|인상|내리|줄이|인하)/.test(v) && /(면|시뮬|어떻)/.test(v)) {
      var pct = parseFloat(m[1]);
      var up = /(올리|늘리|인상)/.test(v);
      var f = up ? (1 + pct / 100) : (1 - pct / 100);
      var delta = Math.round(12232412 * (f - 1));
      var rate = (95.6 * f).toFixed(1);
      return { q: v,
        a: '현재 추세에 ' + (up ? '+' : '-') + pct + '%를 적용하면 당월 매출 ' + (delta >= 0 ? '+' : '') + delta.toLocaleString('ko-KR')
          + '천원, 연간 달성률은 ' + rate + '%가 됩니다. 차트에 시나리오 선(점선)을 겹쳐 표시했어요 — R 키로 원상 복구됩니다.',
        act: function () {
          var svg = document.querySelector('.combo svg.line');
          if (!svg) return;
          var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          var y = Math.max(4, Math.min(96, 40 / f));
          ln.setAttribute('x1', 0); ln.setAttribute('x2', 100);
          ln.setAttribute('y1', y); ln.setAttribute('y2', y);
          ln.setAttribute('stroke', 'var(--pos-fill)'); ln.setAttribute('stroke-width', '1.6');
          ln.setAttribute('stroke-dasharray', '5 4'); ln.setAttribute('vector-effect', 'non-scaling-stroke');
          svg.appendChild(ln);
        } };
    }
    /* 엑셀 다운로드: "엑셀로 뽑아줘 / 내보내줘 / 다운로드" — 현재 화면 표를 CSV로 저장 */
    if (/(엑셀|excel|csv)/i.test(v) || (/(다운로드|내보내)/.test(v) && /(표|목록|내역|데이터)/.test(v))) {
      var xt = document.querySelector('table.grid');
      if (xt) {
        var xr = [].slice.call(xt.rows).map(function (tr) {
          return [].slice.call(tr.cells).map(function (td) { return td.textContent.trim(); });
        });
        return { q: v, hv: 1,
          a: '「' + pageTitle() + '」 화면의 표 ' + (xr.length - 1) + '행을 정리해 엑셀 파일로 저장했어요. 다운로드 폴더에서 확인하세요 — 열 구성은 화면과 동일합니다.',
          act: function () { dlCsv(pageTitle().replace(/\s+/g, '_'), xr); } };
      }
      return { q: v,
        a: '이 화면에는 내보낼 표가 없어요. 재고 분석·주문 목록처럼 표가 있는 화면에서 다시 요청해주세요.' };
    }
    /* 보고서 초안 */
    if (/(보고서|리포트)/.test(v) && /(만들|써|초안|작성)/.test(v)) {
      return { q: v,
        a: '「' + pageTitle() + '」 화면 기준으로 주간보고 초안을 만들었어요 — 핵심 지표 요약과 특이사항 3건이 담겨 있습니다. 보고서 만들기에서 다듬어 발행하세요.',
        link: { href: 'report_builder.html?draft=1', label: '보고서 만들기에서 열기' } };
    }
    return null;
  }

  function sendFree() {
    var inp = panel.querySelector('.swai-in');
    var v = (inp.value || '').trim();
    if (!v || busy) return;
    inp.value = '';
    var it = intents(v);
    if (it) { play(it, v); return; }
    /* 1) 현재 화면 시나리오 → 2) 전 화면 통합 검색 → 3) 안내 멘트 */
    var bi = -1, bs = 0;
    qa.forEach(function (s, i) { var sc = scoreOf(s, v); if (sc > bs) { bs = sc; bi = i; } });
    if (bi > -1 && bs >= 2) { play(bi, v); return; }
    var best = null; bs = Math.max(bs, 1);
    allScen().forEach(function (s) { var sc = scoreOf(s, v); if (sc > bs) { bs = sc; best = s; } });
    if (best) { play(best, v); return; }
    if (bi > -1 && bs >= 1) { play(bi, v); return; }
    play({ q: v, a: '' }, v);
  }
})();
