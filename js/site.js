// 모든 페이지 공통: 상단 메뉴, 전체 메뉴, 나타나기 효과, 알림
// 첫 화면 제목: 글자를 하나씩 나눠 차례로 올라오게(--d = 순번). 영어 표(ONE·INTERNATIONAL)는 따로 순번(--t)
(() => {
  const h = document.querySelector('.v-copy h2');
  if (!h) return;
  let d = 0;
  const split = (node, tag) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        if (!n.textContent.trim()) { if (n.textContent.includes('\n')) n.remove(); return; } // 줄바꿈 들여쓰기는 버림, 글자 사이 띄어쓰기는 그대로
        const frag = document.createDocumentFragment();
        [...n.textContent].forEach((c, k) => {
          const s = document.createElement('span');
          s.className = tag ? 'tc' : 'ch';
          s.textContent = c;
          if (tag) s.style.setProperty('--t', k); else s.style.setProperty('--d', c.trim() ? d++ : d);
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) split(n, tag || n.classList.contains('tag'));
    });
  };
  split(h, false);
})();

// 첫 화면 빛줄기: 글자마다 첫 화면 왼쪽에서 얼마나 떨어져 있는지(--x)를 적어 둠
(() => {
  const v = document.querySelector('.visual');
  if (!v) return;
  const put = () => {
    const vl = v.getBoundingClientRect().left;
    v.querySelectorAll('.v-copy .key .ch, .v-en b').forEach(el => el.style.setProperty('--x', (el.getBoundingClientRect().left - vl) + 'px'));
  };
  put();
  if (document.fonts) document.fonts.ready.then(put);
  addEventListener('load', put);
  addEventListener('resize', put);
})();
const gnb = document.getElementById('gnb');
const menu = document.querySelector('.menu');
// 흰 판은 가장 긴 하위 메뉴(회사소개 6줄)까지 덮도록 높이를 직접 잰다
const fitSub = () => {
  const h = Math.max(0, ...[...menu.querySelectorAll('.sub')].map(u => u.scrollHeight));
  if (h) gnb.style.setProperty('--sub-h', h + 'px');
};
fitSub(); addEventListener('resize', fitSub); document.fonts && document.fonts.ready.then(fitSub);
menu.addEventListener('mouseenter', () => gnb.classList.add('on'));
gnb.addEventListener('mouseleave', () => gnb.classList.remove('on'));

// 첫 화면(또는 하위 페이지 상단 그림)을 지나면 흰 바탕
const heroEl = document.querySelector('.visual, .sub-visual');
const onScroll = () => gnb.classList.toggle('scrolled', !heroEl || scrollY > heroEl.offsetHeight - 100);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// 전체 메뉴
const all = document.getElementById('allmenu');
const setAll = open => { all.classList.toggle('open', open); document.body.classList.toggle('lock', open); };
document.querySelector('.btn-all').onclick = () => setAll(true);
all.querySelector('.btn-close').onclick = () => setAll(false);
all.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setAll(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setAll(false); });

// 알림
function toast(msg, err) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.toggle('err', !!err);
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3200);
}
document.querySelectorAll('.lang-en').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast('영문 페이지는 준비 중입니다.'); }));

// 화면에 들어오면 나타나기
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// 메인 첫 화면: 배경 작품 영상을 차례로 (왼쪽 아래에 지금 나오는 작품 이름)
const reel = [...document.querySelectorAll('.reel video')];
if (reel.length) {
  const dots = [...document.querySelectorAll('#vDots i')], cap = document.getElementById('vCap');
  const DUR = 10500; // 영상마다 약 11초
  let idx = -1, timer;
  const go = n => {
    const prev = reel[idx];
    idx = (n + reel.length) % reel.length;
    const v = reel[idx], next = reel[(idx + 1) % reel.length];
    v.preload = 'auto'; next.preload = 'auto'; // 다음 영상은 미리 받아 둠
    const play = () => { try { v.currentTime = 0; } catch (e) {} v.play().catch(() => {}); };
    v.readyState >= 1 ? play() : v.addEventListener('loadedmetadata', play, { once: true });
    v.classList.add('on');
    if (prev && prev !== v) { prev.classList.remove('on'); setTimeout(() => prev.pause(), 1500); }
    if (cap) { cap.style.opacity = 0; setTimeout(() => { cap.textContent = v.dataset.cap || ''; cap.style.opacity = 1; }, 300); }
    dots.forEach((d, k) => { d.classList.remove('on'); void d.offsetWidth; d.classList.toggle('on', k === idx); });
    clearTimeout(timer); timer = setTimeout(() => go(idx + 1), DUR);
  };

  // 첫 화면 등장 (12-07): 글자 → '하' 위 빛 알갱이가 커짐 → 빛줄기가 글자 속을 지나 '계'로 → '계'에서 번쩍 → 그 자리에서 영상 칸이 튀어나오고 글자는 제자리(왼쪽)로
  // 마지막 배치는 CSS 그대로이고, 등장하는 동안만 글자를 화면 가운데로 옮겨 둠(translate). 시각은 lock이 풀린 때(글자 올라오기 시작)부터
  const hero = document.querySelector('.visual');
  const copy = hero && hero.querySelector('.v-copy');
  // 옮길 것: 줄(.ln)은 줄 칸째 옮기되 자리는 안의 글자 폭으로 잼 (.ln은 글자가 올라오도록 넘침을 가려 두어 안의 글자만 옮기면 잘림)
  const flipEls = copy ? [...copy.querySelectorAll('h2 .ln'), ...copy.querySelectorAll('.v-en, .v-line, p')] : [];
  const measureOf = el => el.classList.contains('ln') ? el.firstElementChild : el;
  const prep = () => {
    if (!hero || !hero.classList.contains('intro')) return;
    flipEls.forEach(el => el.style.translate = 'none');
    const W = hero.clientWidth, H = hero.clientHeight;
    const dy = H / 2 - (copy.offsetTop + copy.offsetHeight / 2);
    flipEls.forEach(el => {
      const m = measureOf(el);
      let x = m.offsetLeft, p = m.offsetParent;
      while (p && p !== hero) { x += p.offsetLeft; p = p.offsetParent; }
      el.style.transition = 'none'; // 가운데로 옮겨 두는 것은 바로 (전에는 이것도 1초 동안 옆으로 미끄러져 글자가 옆에서 오는 것처럼 보였음)
      el.style.translate = `${W / 2 - (x + m.offsetWidth / 2)}px ${dy}px`;
    });
    void hero.offsetWidth;
    flipEls.forEach(el => el.style.transition = '');
  };
  prep();
  if (document.fonts) document.fonts.ready.then(prep);
  addEventListener('resize', prep);
  // 글자 반짝임(빛줄기) 되풀이: 빛줄기를 글자가 있는 자리만 천천히 지나가게 (12-07 대표 "반사되는 거 너무 빠름")
  // 전에는 화면 폭 전체를 2.4초에 지나 글자 위는 0.5초쯤이었음 → 글자 폭을 2.6초에 지나고 4초 쉼
  let loopAnim = null;
  const startLoop = () => {
    if (loopAnim) loopAnim.cancel();
    const hr = hero.getBoundingClientRect();
    const xs = [...hero.querySelectorAll('.v-copy .key .ch, .v-en b')].flatMap(el => { const r = el.getBoundingClientRect(); return [r.left - hr.left, r.right - hr.left]; });
    const a = Math.min(...xs) - 120, b = Math.max(...xs) + 120;
    loopAnim = hero.animate([{ '--s': a + 'px', offset: 0 }, { '--s': b + 'px', offset: .4 }, { '--s': b + 'px', offset: 1 }],
      { duration: 6600, delay: 1500, iterations: Infinity, easing: 'ease-in-out' });
  };
  addEventListener('resize', () => { if (loopAnim) startLoop(); });
  const startHero = () => {
    if (!hero || !hero.classList.contains('intro') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (hero) { hero.classList.remove('intro'); flipEls.forEach(el => el.style.translate = 'none'); }
      go(0); return;
    }
    prep();
    const spark = hero.querySelector('.v-spark');
    const keys = [...copy.querySelectorAll('.key .ch')];
    // 글자 자리: 떨어지는 중인 글자는 떨어진 뒤 자리로 잼 (전에는 덜 떨어진 자리를 재 불빛이 글자 위 빈 곳에 떴음 — 12-12 대표 "따로노는데")
    const at = (el, fx, fy) => { const r = el.getBoundingClientRect(), h = hero.getBoundingClientRect(), t = getComputedStyle(el).transform, dy = t && t !== 'none' ? new DOMMatrix(t).m42 : 0; return [r.left - h.left + r.width * fx, r.top - dy - h.top + r.height * fy]; };
    const pos = (x, y, sc, rot) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${sc}) rotate(${rot}deg)`;
    // 글자 자체가 빛나는 정도 (불빛과 같은 박자로 — 12-12 대표 "따로노는데": 전에는 빛 그림만 글자 위에 떠 있고 글자는 그대로였음)
    // 12-13 대표 "지금도그러잖아" — 글자 칸에 filter를 걸면 글자 속 반짝임(background-clip:text)이 풀려 글자 칸 네모가 드러났음
    // → 글자 자체는 건드리지 않고, 같은 글자를 바탕 없는 투명 글씨로 바로 뒤에 깔아 그 그림자로만 빛을 냄
    const glow = a => `0 0 ${Math.round(22 * a)}px rgba(157,182,227,${(.9 * a).toFixed(2)}), 0 0 ${Math.round(8 * a)}px rgba(255,255,255,${(.6 * a).toFixed(2)})`;
    const glowBehind = (ch, frames, timing) => {
      const g = document.createElement('span');
      g.textContent = ch.textContent;
      g.setAttribute('aria-hidden', 'true');
      Object.assign(g.style, { position: 'absolute', left: ch.offsetLeft + 'px', top: ch.offsetTop + 'px', width: ch.offsetWidth + 'px', height: ch.offsetHeight + 'px', padding: '0 .08em', boxSizing: 'border-box', whiteSpace: 'pre', color: 'transparent', pointerEvents: 'none' });
      ch.before(g);
      g.animate(frames.map(f => ({ ...f, textShadow: glow(f.a) })).map(({ a, ...f }) => f), timing).onfinish = () => g.remove();
    };
    setTimeout(() => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      dispatchEvent(new Event('resize')); // 빛줄기 글자 자리(--x)를 지금 자리로 (글꼴을 다 받은 뒤 재야 글자 자리와 불빛 자리가 어긋나지 않음)
      const ha = keys[0], gye = keys[keys.length - 1];
      const [x1, y1] = at(ha, .107, .287); // 'ㅎ' 가로획 왼쪽 끝 (12-13 대표 "ㅗ이부분에서 좌측끝" — Noto Sans KR 900 글꼴을 그려 잰 획 끝 자리)
      // '계'의 ㅣ 획 아래 끝 (글자 칸 오른쪽 안 · 아래)
      const [x2, y2] = at(gye, .818, 1.022); // '계' 오른쪽 ㅣ 획 맨 아래 끝 (같은 방법으로 잼, 획 끝이 글자 칸보다 조금 아래)
      // 1) '하' 윗부분에서 빛 알갱이가 점점 밝아지며 커지고, '하' 글자도 같이 빛남 → 한동안 머물다 같이 사라짐 (자리는 그대로)
      // 12-12 대표 "점차밝아지는것도아니고 따로노는데" — 전에는 0.45초 만에 다 켜지고(툭 나타남) 130도 돌아 글자와 따로 도는 그림처럼 보였음
      // → 1초 동안 어둡게 시작해 천천히 밝아짐(ease-in), 도는 것은 20도 안쪽, 글자 빛과 같은 키프레임
      // 12-13 대표 "이번엔너무느림" → 0.5초 안에 밝아짐(처음에 빨리 오르고 끝에서 부드럽게 ease-out)
      // 12-13 대표 "속도도 지금 좀 느려 조금더 줄이는거로" → 전체 약 0.7배: '하' 3.0→2.2초(0.4초에 다 밝음), 빛줄기 2.4초 뒤→1.7초 뒤·2.8→2.0초, '계' 4.8초→3.4초·3.2→2.4초, 영상 8.5초→6.0초
      spark.animate([
        { transform: pos(x1, y1, 1, 0), opacity: 0, easing: 'ease-out' },
        { transform: pos(x1, y1, 1.7, 8), opacity: 1, offset: .18, easing: 'ease-in-out' },
        { transform: pos(x1, y1, 1.6, 14), opacity: 1, offset: .72, easing: 'ease-in' },
        { transform: pos(x1, y1, .3, 20), opacity: 0 }],
        { duration: 2200, fill: 'forwards' });
      glowBehind(ha, [{ a: 0, easing: 'ease-out' }, { a: 1, offset: .18 }, { a: 1, offset: .72, easing: 'ease-in' }, { a: 0 }], { duration: 2200 });
      // 2) 알갱이가 사라지는 때부터 글자 속 반짝임이 '하'에서 '계'까지 글자를 따라감
      const hr = hero.getBoundingClientRect(), gr = gye.getBoundingClientRect();
      const sFrom = x1 - 80, sTo = gr.right - hr.left + 30;
      setTimeout(() => {
        hero.animate([{ '--s': sFrom + 'px' }, { '--s': sTo + 'px' }], { duration: 2000, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
      }, 1700);
      // 3) 반짝임이 '계'에 닿을 때 ㅣ 아래 끝에서 다시 반짝
      setTimeout(() => {
        spark.classList.add('navy');
        // 12-12 대표 "계자로 갓을때는 존나빠르게 사라지네" — 크게 켜진 채 약 2초 머물고 0.7초에 걸쳐 사라짐
        // 12-12 대표 "점차밝아지는것도아니고 따로노는데" → '하'와 같이 0.9초 동안 천천히 밝아지고, '계' 글자도 같은 박자로 빛남, 도는 것 20도 안쪽
        spark.animate([
          { transform: pos(x2, y2, 1.1, 0), opacity: 0, easing: 'ease-out' },
          { transform: pos(x2, y2, 1.8, 6), opacity: 1, offset: .17, easing: 'ease-in-out' },
          { transform: pos(x2, y2, 2, 12), opacity: 1, offset: .5, easing: 'ease-in-out' },
          { transform: pos(x2, y2, 1.9, 16), opacity: 1, offset: .78, easing: 'ease-in' },
          { transform: pos(x2, y2, .3, 20), opacity: 0 }],
          { duration: 2400, fill: 'forwards' });
        glowBehind(gye, [{ a: 0, easing: 'ease-out' }, { a: 1, offset: .17 }, { a: 1, offset: .78, easing: 'ease-in' }, { a: 0 }], { duration: 2400 });
        // 둥근 선 고리(.v-ring)는 12-12 대표 "선몇개랑 … 만든티"로 뺌 — 빛 그림만 씀
      }, 3400);
      // 4) 그 자리에서 영상을 끌어냄 (영상 칸이 ㅣ 아래 끝에서 커지며 나오고 글자는 제자리로)
      setTimeout(() => {
        // 영상 칸 자리는 offsetLeft/Top으로 잼 (등장 전 작게 줄여 둔 상태라 화면 위 크기로 재면 틀림)
        const reelBox = hero.querySelector('.reel');
        reelBox.style.transformOrigin = `${x2 - reelBox.offsetLeft}px ${y2 - reelBox.offsetTop}px`;
        hero.classList.remove('intro');
        flipEls.forEach(el => el.style.translate = 'none');
        go(0);
        setTimeout(() => { hero.getAnimations({ subtree: true }).filter(a => !(a instanceof CSSAnimation) && !(a instanceof CSSTransition)).forEach(a => a.cancel()); dispatchEvent(new Event('resize')); startLoop(); }, 2000);
      }, 6000);
    }), 2000);
  };

  // 인트로: 문구로 회사를 소개 → 실제 로고 → 화면이 걷히고 첫 슬라이드 시작
  const intro = document.getElementById('intro');
  if (intro && !document.documentElement.classList.contains('no-intro')) {
    const STEPS = [ // [작은 글, 큰 글(배열이면 한 단어씩 옆에 쌓임), 보여 줄 시간(ms)]
      ['AI와 사람이 함께 기획하는', 'IP 회사', 1500],
      ['IP에서 시작해', ['게임', '상품', '유통', '무역'], 2400],
      ['그리고 목표는', '종합상사', 1500],
    ];
    const WORD_GAP = 400; // 쌓이는 단어 사이 간격
    const LOGO_MS = 900; // 총 약 6.3초
    const TOTAL = STEPS.reduce((s, x) => s + x[2], 0) + LOGO_MS;
    const small = intro.querySelector('.i-small'), bigBox = intro.querySelector('.i-big');
    const count = intro.querySelector('.i-count'), bar = intro.querySelector('.i-bar i');
    const timers = [];
    document.body.classList.add('lock');

    let at = 0;
    STEPS.forEach(([s, b, ms], i) => {
      timers.push(setTimeout(() => {
        small.textContent = s;
        const words = Array.isArray(b) ? b : [b];
        bigBox.classList.toggle('list', words.length > 1);
        bigBox.innerHTML = '';
        words.forEach((w, k) => {
          const sp = document.createElement('span');
          sp.textContent = w; sp.className = 'in';
          sp.style.animationDelay = k * WORD_GAP + 'ms';
          bigBox.appendChild(sp);
        });
      }, at));
      at += ms;
    });
    timers.push(setTimeout(() => intro.classList.add('show-logo'), at));

    // 0 → 100 숫자와 진행 막대
    const t0 = performance.now();
    const tick = now => {
      const p = Math.min(1, (now - t0) / TOTAL);
      count.textContent = String(Math.round(p * 100)).padStart(2, '0');
      bar.style.transform = 'scaleX(' + p + ')';
      if (p < 1 && !intro.classList.contains('out')) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const end = () => {
      if (intro.classList.contains('out')) return;
      timers.forEach(clearTimeout);
      intro.classList.add('out');
      document.body.classList.remove('lock');
      startHero();
      setTimeout(() => intro.remove(), 800);
    };
    timers.push(setTimeout(end, TOTAL));
    intro.addEventListener('click', end);
  } else {
    if (intro) intro.remove();
    startHero();
  }
}

// 하위 메뉴 띠: 보고 있는 구역 표시
// 하위 메뉴 띠를 탭으로 (개발 과정): 누른 칸만 보이고 나머지는 숨김, 주소 #이름으로 바로 열림
const paneNav = document.querySelector('.lnb[data-panes]');
if (paneNav) {
  const tabs = [...paneNav.querySelectorAll('a[href^="#"]')];
  const panes = tabs.map(a => document.querySelector(a.getAttribute('href')));
  const show = (id, scroll) => {
    let k = panes.findIndex(p => p && p.id === id); if (k < 0) k = 0;
    panes.forEach((p, i) => { if (p) p.hidden = i !== k; });
    tabs.forEach((a, i) => a.classList.toggle('on', i === k));
    dispatchEvent(new Event('resize'));
    if (scroll) toTop();
  };
  // 띠가 위에 붙는 자리(띠 바로 위 칸의 끝)로 올림: 띠 자신은 붙어 있어 자리를 재면 틀림
  const toTop = () => { const above = paneNav.previousElementSibling; const y = above ? above.getBoundingClientRect().bottom + scrollY - (parseFloat(getComputedStyle(paneNav).top) || 0) : 0; if (Math.abs(scrollY - y) > 2) scrollTo({ top: Math.max(0, y), behavior: 'auto' }); };
  tabs.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const id = a.getAttribute('href').slice(1); history.replaceState(null, '', '#' + id); show(id, true); }));
  addEventListener('hashchange', () => show(location.hash.slice(1), true));
  show(location.hash.slice(1), false);
  if (location.hash) { toTop(); addEventListener('load', () => setTimeout(toTop, 0)); }
}

const lnbLinks = [...document.querySelectorAll('.lnb:not([data-panes]) a[href^="#"]')];
if (lnbLinks.length) {
  const secs = lnbLinks.map(a => document.querySelector(a.getAttribute('href')));
  const mark = () => {
    let i = 0;
    secs.forEach((s, k) => { if (s && s.getBoundingClientRect().top < 220) i = k; });
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) i = secs.length - 1;
    lnbLinks.forEach((a, k) => a.classList.toggle('on', k === i));
  };
  addEventListener('scroll', mark, { passive: true }); mark();
}

// 펼치기 (소식 · 자주 묻는 질문)
document.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => b.parentElement.classList.toggle('open')));

// 분류 버튼 (소식 · 자주 묻는 질문)
document.querySelectorAll('.tabs').forEach(tabs => {
  const items = document.querySelectorAll(tabs.dataset.target);
  const empty = document.querySelector(tabs.dataset.empty);
  tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    tabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    let shown = 0;
    items.forEach(it => { const ok = b.dataset.cat === 'all' || it.dataset.cat === b.dataset.cat; it.hidden = !ok; shown += ok; });
    if (empty) empty.style.display = shown ? 'none' : 'block';
  }));
});

// 주소의 #번호로 들어오면 그 글을 펼침 (news.html#n3)
if (location.hash) {
  const row = document.querySelector(location.hash + '.row, ' + location.hash + '.item');
  if (row) row.classList.add('open');
}

// 문의 양식 (EmailJS, 기존 사이트와 같은 설정)
const form = document.getElementById('contactForm');
if (form) {
  const type = new URLSearchParams(location.search).get('type');
  if (type) form.subject.value = type;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.agree.checked) { toast('개인정보 수집·이용에 동의해 주세요.', true); return; }
    const d = Object.fromEntries(new FormData(form));
    const btn = form.querySelector('button[type=submit]');
    if (typeof emailjs === 'undefined') { toast('메일 전송 기능을 불러오지 못했습니다. admin@oneintl2025.com 으로 보내 주세요.', true); return; }
    btn.disabled = true; btn.textContent = '보내는 중…';
    emailjs.send('service_oyjuwjp', 'template_maegdeo', {
      name: d.name, company: d.company || '(미입력)', email: d.email, phone: d.phone,
      subject: d.subject, message: d.message, to_email: 'admin@oneintl2025.com'
    }, 'ovyAAdewYgVitoti_')
      .then(() => { toast('문의가 접수되었습니다. 확인 후 연락드리겠습니다.'); form.reset(); })
      .catch(() => toast('보내지 못했습니다. 잠시 후 다시 시도하거나 메일로 보내 주세요.', true))
      .finally(() => { btn.disabled = false; btn.textContent = '문의 보내기'; });
  });
}

// 회사소개 자세히 보기: 한 장씩 넘기는 소개 창
(() => {
  const deck = document.getElementById('deck');
  if (!deck) return;
  const track = deck.querySelector('.track'), sls = [...deck.querySelectorAll('.sl')];
  const dots = deck.querySelector('.dots'), prev = deck.querySelector('.prev'), next = deck.querySelector('.next');
  let i = 0;
  const go = k => {
    i = Math.max(0, Math.min(sls.length - 1, k));
    track.style.transform = `translateX(${-i * 100}%)`;
    [...dots.children].forEach((d, n) => d.classList.toggle('on', n === i));
    sls.forEach((s, n) => s.setAttribute('aria-hidden', n !== i));
    prev.disabled = i === 0; next.disabled = i === sls.length - 1;
  };
  sls.forEach((_, k) => { const d = document.createElement('i'); d.onclick = () => go(k); dots.appendChild(d); });
  const open = on => {
    deck.classList.toggle('open', on); deck.setAttribute('aria-hidden', !on);
    document.body.classList.toggle('lock', on);
    if (on) go(0);
  };
  document.querySelectorAll('[data-deck]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(true); }));
  deck.querySelector('.x').onclick = () => { open(false); if (/^#deck-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); };
  // 주소 #deck-03 처럼 열면 소개 창을 그 장(장 번호 = 위 작은 번호, ABOUT US가 0)으로 바로 엶 (개발 과정 페이지의 '다음 →')
  const fromHash = () => { const m = location.hash.match(/^#deck-(\d+)$/); if (m) { open(true); go(+m[1]); } };
  fromHash(); addEventListener('hashchange', fromHash);
  prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1);
  addEventListener('keydown', e => {
    if (!deck.classList.contains('open')) return;
    if (e.key === 'Escape') open(false);
    else if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
  });
  const stage = deck.querySelector('.stage');
  let sx = null, sy = 0;
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();

// 옆으로 넘기는 카드 줄: [data-hs] 바로 앞 제목 칸의 ←·→ 단추로 한 장씩
document.querySelectorAll('[data-hs]').forEach(row => {
  const ctrl = row.previousElementSibling && row.previousElementSibling.querySelector('.hs-ctrl');
  if (!ctrl) return;
  const prev = ctrl.querySelector('.prev'), next = ctrl.querySelector('.next');
  const step = () => { const c = row.firstElementChild; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 0) : row.clientWidth; };
  const sync = () => { prev.disabled = row.scrollLeft < 4; next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4; };
  prev.addEventListener('click', () => row.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => row.scrollBy({ left: step(), behavior: 'smooth' }));
  row.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync();
});
