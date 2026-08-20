(function () {
  'use strict';

  const chipListEl      = document.getElementById('categoryFilter');
  const faceFrontEl     = document.getElementById('faceFront');
  const faceBackEl      = document.getElementById('faceBack');
  const flipCardEl      = document.getElementById('flipCard');
  const flipCardInnerEl = document.getElementById('flipCardInner');
  const drawButtonEl    = document.getElementById('drawButton');
  const progressEl      = document.getElementById('progress');
  const subtitleEl      = document.getElementById('subtitle');
  const logLinkEl       = document.getElementById('logLink');
  const drawLogEl       = document.getElementById('drawLog');
  const drawLogScrimEl  = document.getElementById('drawLogScrim');
  const drawLogCloseEl  = document.getElementById('drawLogClose');
  const drawLogDoneEl   = document.getElementById('drawLogDone');
  const drawLogClearEl  = document.getElementById('drawLogClear');
  const drawLogBodyEl   = document.getElementById('drawLogBody');
  const logCountEl      = document.getElementById('logCount');

  const state = {
    filter: null,
    order: [],
    i: -1,
    deg: 0,
    dur: 0.7,
    faces: [{ isArt: true }, { empty: true }],
    history: [],
    logOpen: false
  };

  function buildOrder(filter) {
    const pool = CARDS
      .map(function (_, idx) { return idx; })
      .filter(function (idx) { return !filter || CARDS[idx].cat === filter; });
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    return pool;
  }

  function faceFor(card) {
    return {
      isCard: true,
      cat: card.cat,
      q: card.q,
      art: CARD_ART[card.cat] ? 'url(' + CARD_ART[card.cat] + ')' : 'none'
    };
  }

  function next() {
    const i = state.i + 1;
    const card = CARDS[state.order[i % state.order.length]];
    const target = ((state.deg / 180) + 1) % 2;
    state.faces[target] = faceFor(card);
    state.i = i;
    state.deg += 180;
    state.dur = 0.7;
    state.history = state.history.concat([{
      no: state.history.length + 1,
      cat: card.cat,
      q: card.q,
      icon: ICONS[card.cat] || '#icon-all'
    }]);
    render();
  }

  function toggle() {
    if (state.i < 0) return;
    const target = ((state.deg / 180) + 1) % 2;
    const cur = state.faces[Math.round(state.deg / 180) % 2];
    state.faces[target] = cur.isCard ? { isArt: true } : faceFor(CARDS[state.order[state.i % state.order.length]]);
    state.deg += 180;
    state.dur = 0.7;
    render();
  }

  function setFilter(key) {
    const target = ((state.deg / 180) + 1) % 2;
    state.faces[target] = { isArt: true };
    state.filter = key;
    state.order = buildOrder(key);
    state.i = -1;
    state.deg += 180;
    state.dur = 0.7;
    render();
  }

  function openLog() {
    state.logOpen = true;
    renderLog();
    drawLogEl.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLog() {
    state.logOpen = false;
    drawLogEl.hidden = true;
    document.body.style.overflow = '';
  }

  function clearLog() {
    state.history = [];
    renderLog();
    render();
  }

  function buildCover() {
    const wrap = document.createElement('div');
    wrap.className = 'card-cover';
    const inlay = document.createElement('div');
    inlay.className = 'card-cover__inlay';
    wrap.appendChild(inlay);
    return wrap;
  }

  function buildQuestionCard(face) {
    const wrap = document.createElement('div');
    wrap.className = 'question-card';

    const illustration = document.createElement('div');
    illustration.className = 'question-card__illustration';
    illustration.style.backgroundImage = face.art;

    const inlay = document.createElement('div');
    inlay.className = 'question-card__inlay';

    const header = document.createElement('div');
    header.className = 'question-card__header';
    const category = document.createElement('div');
    category.className = 'question-card__category';
    category.textContent = face.cat;
    header.appendChild(category);

    const body = document.createElement('div');
    body.className = 'question-card__body';
    const text = document.createElement('p');
    text.className = 'question-card__text';
    text.textContent = face.q;
    body.appendChild(text);

    wrap.appendChild(illustration);
    wrap.appendChild(inlay);
    wrap.appendChild(header);
    wrap.appendChild(body);
    return wrap;
  }

  function renderFace(el, face, side) {
    el.innerHTML = '';
    el.className = 'flip-card__face flip-card__face--' + side;
    if (face && face.isArt) {
      el.appendChild(buildCover());
    } else if (face && face.isCard) {
      el.appendChild(buildQuestionCard(face));
    }
  }

  function renderChips() {
    const chips = [{ label: '全部 ' + CARDS.length + ' 題', key: null }]
      .concat(DECK.map(function (d) { return { label: d[0], key: d[0] }; }));

    chipListEl.innerHTML = '';
    chips.forEach(function (chip) {
      const active = state.filter === chip.key;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip' + (active ? ' filter-chip--is-active' : '');
      btn.setAttribute('aria-pressed', String(active));

      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('class', 'filter-chip__icon');
      icon.setAttribute('viewBox', '0 0 24 24');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', chip.key ? ICONS[chip.key] : '#icon-all');
      icon.appendChild(use);

      const label = document.createElement('span');
      label.className = 'filter-chip__label';
      label.textContent = chip.label;

      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener('click', function () { setFilter(chip.key); });
      chipListEl.appendChild(btn);
    });
  }

  function renderLog() {
    const progress = '此牌組 ' + state.order.length + ' 張 · 已抽 ' + Math.min(state.i + 1, state.order.length) + ' 張';
    logCountEl.textContent = progress;

    drawLogBodyEl.innerHTML = '';

    if (state.history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'draw-log__empty';
      empty.textContent = '還沒有抽過卡片，按「抽下一張」開始吧。';
      drawLogBodyEl.appendChild(empty);
      return;
    }

    const ol = document.createElement('ol');
    ol.className = 'draw-log__list';

    const reversed = state.history.slice().reverse();
    reversed.forEach(function (item) {
      const li = document.createElement('li');
      li.className = 'draw-log__item';

      const no = document.createElement('span');
      no.className = 'draw-log__item-no';
      no.textContent = item.no;

      const main = document.createElement('div');
      main.className = 'draw-log__item-main';

      const catRow = document.createElement('span');
      catRow.className = 'draw-log__item-category';

      const iconSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      iconSvg.setAttribute('class', 'draw-log__item-icon');
      iconSvg.setAttribute('viewBox', '0 0 24 24');
      iconSvg.setAttribute('width', '13');
      iconSvg.setAttribute('height', '13');
      iconSvg.setAttribute('fill', 'none');
      iconSvg.setAttribute('stroke', 'currentColor');
      iconSvg.setAttribute('stroke-width', '1.3');
      iconSvg.setAttribute('stroke-linecap', 'round');
      iconSvg.setAttribute('stroke-linejoin', 'round');
      const iconUse = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      iconUse.setAttribute('href', item.icon);
      iconSvg.appendChild(iconUse);
      catRow.appendChild(iconSvg);
      catRow.appendChild(document.createTextNode(' ' + item.cat));

      const qText = document.createElement('span');
      qText.className = 'draw-log__item-question';
      qText.textContent = item.q;

      main.appendChild(catRow);
      main.appendChild(qText);

      li.appendChild(no);
      li.appendChild(main);
      ol.appendChild(li);
    });

    drawLogBodyEl.appendChild(ol);
  }

  function render() {
    renderChips();
    renderFace(faceFrontEl, state.faces[0], 'front');
    renderFace(faceBackEl, state.faces[1], 'back');
    flipCardInnerEl.style.transitionDuration = state.dur + 's';
    flipCardInnerEl.style.transform = 'rotateY(' + state.deg + 'deg)';
    progressEl.textContent = '此牌組 ' + state.order.length + ' 張 · 已抽 ' + Math.min(state.i + 1, state.order.length) + ' 張';
  }

  function setLoadingState(loading) {
    drawButtonEl.disabled = loading;
    drawButtonEl.textContent = loading ? '載入中…' : '抽下一張';
  }

  function setError(msg) {
    drawButtonEl.disabled = true;
    drawButtonEl.textContent = '載入失敗';
    progressEl.textContent = msg;
  }

  drawButtonEl.addEventListener('click', next);
  flipCardEl.addEventListener('click', toggle);
  flipCardEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
  logLinkEl.addEventListener('click', openLog);
  drawLogScrimEl.addEventListener('click', closeLog);
  drawLogCloseEl.addEventListener('click', closeLog);
  drawLogDoneEl.addEventListener('click', closeLog);
  drawLogClearEl.addEventListener('click', clearLog);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !drawLogEl.hidden) closeLog();
  });

  // ── 初始化：先從 Google Sheets 載入題目 ──────────────────────────────
  setLoadingState(true);

  loadDeck()
    .then(function () {
      if (CARDS.length === 0) {
        setError('牌組是空的，請先填好試算表並更新 SHEET_URL。');
        return;
      }
      // 更新副標題顯示實際題數與分類數
      if (subtitleEl) {
        subtitleEl.textContent = DECK.length + ' 大面向 · ' + CARDS.length + ' 道開放式問句 · 抽一張，慢慢聊。';
      }
      state.order = buildOrder(null);
      setLoadingState(false);
      render();
    })
    .catch(function (err) {
      console.error(err);
      setError('無法載入試算表，請確認 SHEET_URL 是否正確。');
    });

})();
