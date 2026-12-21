// 히어로 키워드 드래그 샘플 (디자인 비교용 프로토타입)
// ※ 모든 문구는 임시입니다. 실제 내용으로 교체해야 합니다.
(() => {
  const DEFAULT = {
    id: 'default',
    label: '프론트엔드',
    desc: 'React와 Tailwind CSS로 <strong>처음 보는 사람도 바로 쓰는 화면</strong>을 만듭니다.',
  };

  // x, y: 키워드 영역 안의 위치(%), r: 기울기(deg)
  const KEYWORDS = [
    { id: 'ai', label: 'AI 협업형', x: 6, y: 4, r: -4,
      desc: 'AI 에이전트와 <strong>규약(하네스)을 먼저 세우고</strong> 함께 일합니다. 빠르게 만들되 검증한 결과만 남깁니다.' },
    { id: 'user', label: '사용자 중심', x: 38, y: 12, r: 5,
      desc: '기능보다 <strong>사용자가 겪는 흐름</strong>을 먼저 그립니다. 와이어프레임과 유즈케이스를 맞춰 보고 화면을 만듭니다.' },
    { id: 'data', label: '데이터 기반', x: 68, y: 2, r: -3,
      desc: '복잡한 데이터를 <strong>한눈에 읽히는 대시보드와 보고서</strong>로 바꾸는 일을 좋아합니다.' },
    { id: 'fullstack', label: '풀스택 지향', x: 14, y: 30, r: 3,
      desc: '화면에서 끝나지 않고 <strong>FastAPI와 OpenAI 챗봇까지</strong> 직접 연결해 봅니다.' },
    { id: 'team', label: '협업하는', x: 50, y: 36, r: -5,
      desc: '팀 프로젝트에서 <strong>백엔드와 요구사항을 맞추는 다리</strong> 역할을 합니다. 필요한 변경은 요청 사항으로 정리해 전달합니다.' },
    { id: 'careful', label: '꼼꼼한', x: 74, y: 26, r: 4,
      desc: '<strong>실제로 실행해 본 결과만</strong> 보고합니다. 린트·빌드·테스트를 통과해야 끝난 작업입니다.' },
    { id: 'learner', label: '빠르게 배우는', x: 8, y: 62, r: -3,
      desc: '처음 쓰는 기술도 <strong>작게 만들어 보며</strong> 익힙니다. 이 포트폴리오도 그렇게 만들고 있습니다.' },
    { id: 'foodie', label: '맛집 탐방하는', x: 42, y: 70, r: 6,
      desc: '좋은 식당에서 <strong>잘 설계된 경험</strong>이 무엇인지 관찰하는 걸 좋아합니다.' },
    { id: 'secret', label: '???', slot: '궁금한 게 많은', x: 72, y: 58, r: -6,
      desc: '찾으셨네요! 더 궁금한 점은 <strong>챗봇에게 물어보세요</strong>. (챗봇 미구현)' },
  ];

  const root = document.getElementById('hero');
  const eyebrow = root.dataset.eyebrow || 'Frontend Developer — React · Tailwind CSS · FastAPI';

  root.innerHTML = `
    <div class="hero-copy">
      <p class="eyebrow">${eyebrow}</p>
      <h1 class="headline">
        <span class="hl-muted">저는</span>
        <button type="button" class="slot" aria-label="선택된 키워드: ${DEFAULT.label}. 누르면 처음으로">
          <span class="slot-pill"><span class="slot-text">${DEFAULT.label}</span></span>
          <i class="handle h-tl"></i><i class="handle h-tr"></i><i class="handle h-bl"></i><i class="handle h-br"></i>
        </button>
        <span class="hl-muted">개발자</span>
        <span><span class="hl-name">오기석</span><span class="hl-muted">입니다.</span></span>
      </h1>
      <p class="desc" aria-live="polite">${DEFAULT.desc}</p>
      <p class="hint">키워드를 끌어 칸에 놓거나 눌러 보세요 · 칸을 누르면 처음으로</p>
    </div>
    <ul class="field" aria-label="키워드">
      ${KEYWORDS.map((k) => `
        <li style="--x:${k.x}%;--y:${k.y}%">
          <button type="button" class="pill" data-id="${k.id}" style="--r:${k.r}deg">${k.label}</button>
        </li>`).join('')}
    </ul>
  `;

  const slot = root.querySelector('.slot');
  const slotPill = root.querySelector('.slot-pill');
  const slotText = root.querySelector('.slot-text');
  const desc = root.querySelector('.desc');
  const pills = [...root.querySelectorAll('.pill')];
  let current = DEFAULT.id;

  const find = (id) => (id === DEFAULT.id ? DEFAULT : KEYWORDS.find((k) => k.id === id));
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  function select(id) {
    if (id === current) return;
    const k = find(id);
    const text = k.slot || k.label;

    pills.forEach((p) => {
      const used = p.dataset.id === id;
      p.classList.toggle('is-used', used);
      p.tabIndex = used ? -1 : 0;
    });

    // 칸 너비를 부드럽게 바꾼다
    const from = slotPill.getBoundingClientRect().width;
    slotText.textContent = text;
    slotPill.style.width = 'auto';
    const to = slotPill.getBoundingClientRect().width;
    slotPill.style.width = `${from}px`;
    void slotPill.offsetWidth;
    slotPill.style.width = `${to}px`;
    restart(slotText, 'swap');

    desc.innerHTML = k.desc;
    restart(desc, 'swap');
    slot.setAttribute('aria-label', `선택된 키워드: ${text}. 누르면 처음으로`);
    current = id;
  }

  slotPill.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'width') slotPill.style.width = 'auto';
  });
  slot.addEventListener('click', () => select(DEFAULT.id));

  function overSlot(pill) {
    const p = pill.getBoundingClientRect();
    const s = slot.getBoundingClientRect();
    const cx = p.left + p.width / 2;
    const cy = p.top + p.height / 2;
    const pad = 24;
    return cx > s.left - pad && cx < s.right + pad && cy > s.top - pad && cy < s.bottom + pad;
  }

  let drag = null;
  let suppressClick = false;

  pills.forEach((pill) => {
    pill.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      suppressClick = false;
      drag = { pill, x: e.clientX, y: e.clientY, dx: 0, dy: 0, moved: false };
      pill.setPointerCapture(e.pointerId);
    });

    pill.addEventListener('pointermove', (e) => {
      if (!drag || drag.pill !== pill) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      if (!drag.moved) {
        drag.moved = true;
        pill.classList.add('dragging');
        root.classList.add('is-dragging');
      }
      drag.dx = dx;
      drag.dy = dy;
      pill.style.transform = `translate(${dx}px, ${dy}px) rotate(0deg) scale(1.06)`;
      slot.classList.toggle('is-over', overSlot(pill));
    });

    const end = () => {
      if (!drag || drag.pill !== pill) return;
      const d = drag;
      drag = null;
      root.classList.remove('is-dragging');
      if (!d.moved) return; // 탭은 click 이벤트가 처리

      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      const hit = overSlot(pill);
      slot.classList.remove('is-over');
      pill.classList.remove('dragging');

      if (hit) {
        // 칸 위에서 작아지며 사라진 뒤 원래 자리(빈 자리 표시)로 복귀
        pill.style.transform = `translate(${d.dx}px, ${d.dy}px) scale(0.3)`;
        pill.style.opacity = '0';
        select(pill.dataset.id);
        setTimeout(() => {
          pill.style.transition = 'none';
          pill.style.transform = '';
          pill.style.opacity = '';
          void pill.offsetWidth;
          pill.style.transition = '';
        }, 300);
      } else {
        pill.style.transform = ''; // CSS transition으로 제자리 복귀
      }
    };
    pill.addEventListener('pointerup', end);
    pill.addEventListener('pointercancel', end);

    pill.addEventListener('click', () => {
      if (suppressClick) { suppressClick = false; return; }
      select(pill.dataset.id);
    });
  });
})();
