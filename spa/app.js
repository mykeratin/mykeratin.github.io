// Памʼятка «Зимовий домашній SPA-ритуал» на сайті mykeratin.github.io/spa/.
// Дані — у spa/data.json. Редактор: mykeratin.github.io/spa/#edit.
// «Зберегти» копіює новий data.json і відкриває його на GitHub для вставки.
{
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Посилання: лише https, без службових хвостів (fbclid, utm_… тощо).
  const clean = u => { try { const x = new URL(String(u || '').trim()); [...x.searchParams.keys()].filter(k => /^(fbclid|gclid|igshid|yclid|mc_eid|utm_)/i.test(k)).forEach(k => x.searchParams.delete(k)); x.hash = ''; return x.href; } catch { return ''; } };
  const safe = u => { const c = clean(u); return /^https:\/\/[^\s"'<>]+$/i.test(c) ? c : ''; };
  const short = u => { const x = new URL(u); return x.hostname.replace(/^www\./, '') + (x.pathname === '/' ? '' : decodeURI(x.pathname)) + x.search; };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const lines = t => String(t || '').split('\n').map(s => s.trim()).filter(Boolean);
  const GH = 'https://github.com/mykeratin/mykeratin.github.io/edit/main/spa/data.json';
  const DRAFT = 'spa-draft';
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
  const ROLES = ['Шампунь', 'Маска', 'Кондиціонер', 'Незмивний догляд', 'Термозахист', 'Тонування — лише за запитом', 'Інше'];

  let data = null, saved = '';
  let editing = false, dirty = false, readOnly = false, filter = '';

  const toast = (m, ms = 4000) => { const t = $('#toast'); t.textContent = m; clearTimeout(toast.t); toast.t = setTimeout(() => t.textContent = '', ms); };
  const link = (u, txt = 'Посилання') => safe(u) ? ` <a class="lnk" href="${esc(safe(u))}" target="_blank" rel="noopener">${txt} →</a>` : '';
  const setsOf = p => data.sets.filter(s => (p.sets || []).includes(s.id));

  // ---------- Сторінки ----------
  function cover() {
    return `<div class="big">SPA</div>
      <div class="tag">Памʼятка для майстра · My Keratin Academy</div>
      <h1>Зимовий<br>домашній<br><span>SPA-ритуал</span></h1>
      <div class="sub">Як майстру підібрати клієнту набір для домашнього догляду — і використати це як привід написати своїй базі після свят.</div>
      <div class="rule"></div>
      <div class="why">
        <div><div class="n">01</div><p><b>Привід написати.</b> Після свят клієнти давно не були в салоні — коротке особисте повідомлення про догляд нагадує про вас без навʼязливого продажу.</p></div>
        <div><div class="n">02</div><p><b>Консультація.</b> Ви питаєте, що турбує, і пояснюєте, як доглядати вдома, щоб довше зберегти результат процедури.</p></div>
        <div><div class="n">03</div><p><b>Набір під запит.</b> Ви пропонуєте 2–3 засоби під стан волосся, з інструкцією і з урахуванням того, що є в наявності.</p></div>
      </div>
      ${safe(data.shopUrl) ? `<div class="shop">Замовити засоби: <a href="${esc(safe(data.shopUrl))}" target="_blank" rel="noopener">${esc(short(safe(data.shopUrl)))}</a></div>` : ''}
      <div class="foot">Підбір завжди залежить від запиту клієнта, стану волосся, інструкції виробника й наявності.</div>`;
  }

  function consult() {
    return `<div class="big">01</div>
      <div class="tag">Крок за кроком</div>
      <h2>Як провести<br>консультацію</h2>
      <div class="rule"></div>
      <div class="tag">Повідомлення клієнту — можна копіювати</div>
      <div class="sticker">${lines(data.message).map(l => `<p>${esc(l)}</p>`).join('')}<a class="copybtn" href="https://mykeratin.github.io/spa/#copy" target="_blank" rel="noopener">Скопіювати повідомлення</a></div>
      <div style="height:9mm"></div>
      <div class="steps">
        <div class="step"><div class="n">1</div><h3>Вислухайте запит</h3><p>Попросіть назвати одну головну проблему. Набір під одну задачу клієнт використовуватиме охочіше, ніж «усе й одразу».</p></div>
        <div class="step"><div class="n">2</div><h3>Уточніть стан волосся</h3><ul class="check">${lines(data.questions).map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>
        <div class="step"><div class="n">3</div><h3>Оберіть варіант набору</h3><p>Знайдіть запит клієнта на наступній сторінці:</p><ul class="letters">${data.sets.map(s => `<li><b>${esc(s.letter)}</b> — ${esc(s.title)}</li>`).join('')}</ul></div>
        <div class="step"><div class="n">4</div><h3>Перевірте й поясніть</h3><p>Перед тим як назвати ціну, перевірте наявність і сумісність засобів. Потім поясніть порядок використання <b>за інструкцією виробника</b>: що, в якому порядку, скільки тримати і як часто.</p></div>
      </div>`;
  }

  function setBlock(s) {
    const ps = data.products.filter(p => (p.sets || []).includes(s.id));
    const groups = ROLES.map(r => [r, ps.filter(p => (ROLES.includes(p.role) ? p.role : 'Інше') === r)]).filter(g => g[1].length);
    const rows = groups.length ? groups.map(([r, list]) => `<div class="k">${esc(r)}</div><div class="v">${list.map(p =>
      `<div><b>${esc(p.name)}</b>${p.volume ? `, ${esc(p.volume)}` : ''}${p.note ? ` — ${esc(p.note)}` : ''}${link(p.url)}</div>`).join('')}</div>`).join('')
      : `<div class="k">Засоби</div><div class="v muted">Ще не додано.</div>`;
    const price = [s.price && `<b>Ціна набору:</b> ${esc(s.price)}`, s.gift && `<b>Подарунок / знижка:</b> ${esc(s.gift)}`].filter(Boolean).join(' &nbsp;·&nbsp; ');
    return `<div class="set"><div><div class="letter">${esc(s.letter)}</div><h3>${esc(s.title)}</h3><div class="ask"><b>Запит:</b> ${esc(s.ask)}</div></div>
      <div><div class="prod">${rows}</div>${s.check ? `<div class="box"><b>Памʼятка для майстра</b> Щоб коректно запропонувати клієнту цей набір, перевірте: ${esc(s.check)}</div>` : ''}${price ? `<div class="price">${price}</div>` : ''}</div></div>`;
  }

  function ritual() {
    return `<div class="big">02</div>
      <div class="tag">Для клієнта</div>
      <h2>Ритуал удома:<br>3 кроки</h2>
      <p class="small muted" style="margin-top:2mm">Загальна схема. Час витримки й частоту беріть з інструкції конкретного засобу.</p>
      <div class="ritual">
        <div class="card"><div class="n">1</div><h3>Очищення</h3><p>Шампунь за типом шкіри голови. Наносити на корені, довжину промивати піною.</p></div>
        <div class="card"><div class="n">2</div><h3>Маска</h3><p>На віджате рушником волосся, по довжині. Час витримки — за інструкцією. Ретельно змити.</p></div>
        <div class="card"><div class="n">3</div><h3>Захист</h3><p>Незмивний засіб або термозахист — перед феном і праскою, на довжину й кінчики.</p></div>
      </div>
      <p class="small">Надішліть клієнту цю схему разом із назвами засобів — так легше не переплутати порядок.</p>
      <div class="rule"></div>
      <h2 style="font-size:15pt">Що можна обіцяти</h2>
      <div class="two" style="margin-top:4mm">
        <div><h3>Можна — якщо це вказано виробником</h3><ul style="margin-top:2mm"><li>«зволожує», «додає мʼякості й блиску»</li><li>«полегшує розчісування»</li><li>«захищає під час укладання феном чи праскою»</li><li>«допомагає довше зберегти результат процедури»</li></ul></div>
        <div class="no"><h3>Не можна</h3><ul style="margin-top:2mm"><li>«відновлює / лікує пошкоджене волосся»</li><li>«гарантований результат», «назавжди»</li><li>медичні обіцянки щодо шкіри голови — навіть якщо таке слово є в описі засобу</li><li>колір, який тонуючий засіб може не дати</li></ul></div>
      </div>
      <div class="dark" style="margin-top:9mm"><h3>Перед тим як надіслати пропозицію</h3><ul class="check" style="margin-top:3mm">
        <li>Засоби сумісні й підходять під запит і стан волосся</li><li>Є інструкція, і я можу пояснити порядок використання</li>
        <li>Усе є в наявності, або я знаю дату поповнення</li><li>Знаю ціну набору й умови подарунка/знижки, якщо їх затвердили</li></ul></div>`;
  }

  const prHead = `<div class="pr th"><div>Засіб</div><div>Обʼєм</div><div>Для чого</div><div>Набір</div></div>`;
  const prRow = p => `<div class="pr"><div class="nm"><b>${esc(p.name)}</b>${p.brand ? `<span class="muted">${esc(p.brand)}</span>` : ''}</div><div>${esc(p.volume)}</div>
    <div>${p.role ? `<b>${esc(p.role)}.</b> ` : ''}${esc(p.note)}${link(p.url)}</div><div class="sets">${setsOf(p).map(s => esc(s.letter)).join(' ') || '—'}</div></div>`;

  const tip = (t, x) => `<div class="tip"><div class="tag">${t}</div><p>${x}</p></div>`;
  const TIPS = {
    consult: [tip('Порада', 'Пишіть особисто: з іменем клієнта і згадкою про його останню процедуру. Так повідомлення не виглядає розсилкою, і на нього частіше відповідають.')],
    sets: [
      tip('Якщо засобу немає', 'Запропонуйте засіб з тією ж роллю з цього набору або назвіть дату поповнення. Не замінюйте засіб іншим, не перевіривши інструкцію.'),
      tip('Як говорити про ціну', 'Спершу поясніть, яку задачу вирішує набір і як ним користуватися вдома, а потім назвіть ціну набору цілком.'),
      tip('Після покупки', 'Через 2–3 тижні напишіть клієнту й запитайте, чи все зрозуміло з порядком використання. Це гарний привід запросити на наступну процедуру.'),
      tip('Один набір — одна задача', 'Не пропонуйте клієнту одразу кілька наборів. Оберіть один під головний запит, а інше можна додати пізніше.'),
    ],
    ritual: [tip('Порада', 'Надішліть клієнту фото засобів у тому порядку, в якому ними користуватися: шампунь → маска → захист.')],
    list: [tip('Засобу немає в списку?', 'Перш ніж рекомендувати клієнту засіб, якого тут немає, уточніть у My Keratin наявність та інструкцію.')],
  };

  function sections() {
    return [
      { cls: 'cover', html: cover() },
      { html: consult(), tips: TIPS.consult },
      { head: `<div class="tag">Підбір</div><h2>Варіанти набору</h2><p class="small muted" style="margin-top:2mm">Засоби — з асортименту My Keratin. Це варіанти на вибір, а не обовʼязковий склад: беріть те, що підходить клієнту і є в наявності. Повний список — у кінці памʼятки.</p><div class="rule" style="margin:3.5mm 0 4mm"></div>`,
        cont: `<div class="tag">Підбір · продовження</div>`, blocks: data.sets.map(setBlock), tips: TIPS.sets, spread: true },
      { html: ritual(), tips: TIPS.ritual },
      { head: `<div class="tag">Асортимент</div><h2>Увесь домашній догляд</h2><p class="small muted" style="margin:2mm 0 3mm">Літера — у який набір засіб найчастіше входить.</p>${prHead}`,
        cont: `<div class="tag">Увесь домашній догляд · продовження</div>${prHead}`,
        blocks: data.products.length ? data.products.map(prRow) : [`<div class="empty">Засоби ще не додано.</div>`], tips: TIPS.list },
    ];
  }

  function paginate() {
    const desk = $('#desk'); desk.innerHTML = '';
    const newPage = cls => {
      const sh = document.createElement('div'); sh.className = 'sheet';
      sh.innerHTML = `<section class="page ${cls || ''}"><div class="body"></div><div class="pagefoot"><span>Зимовий домашній SPA-ритуал</span><span class="pn"></span></div></section>`;
      desk.appendChild(sh); return sh.querySelector('.body');
    };
    for (const s of sections()) {
      let body = newPage(s.cls); const bodies = [body];
      if (s.html) body.innerHTML = s.html;
      else {
        body.innerHTML = s.head; let placed = 0;
        for (const b of s.blocks) {
          const t = document.createElement('template'); t.innerHTML = b.trim(); const el = t.content.firstElementChild;
          el.dataset.b = 1; body.appendChild(el);
          if (body.scrollHeight > body.clientHeight + 1 && placed) { el.remove(); body = newPage(s.cls); bodies.push(body); body.innerHTML = s.cont; body.appendChild(el); placed = 0; }
          placed++;
        }
      }
      fill(bodies, s);
    }
    [...desk.querySelectorAll('.pn')].forEach((e, i) => e.textContent = i + 1);
    fit();
  }
  // Кнопка «Скопіювати повідомлення»: на сторінці копіює, у PDF веде на сайт.
  $('#desk').addEventListener('click', async e => {
    const b = e.target.closest('.copybtn'); if (!b) return; e.preventDefault();
    const text = lines(data.message).join('\n');
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch {} t.remove(); }
    b.textContent = 'Скопійовано ✓'; setTimeout(() => b.textContent = 'Скопіювати повідомлення', 3000); toast('Повідомлення скопійовано. Вставте його в чат із клієнтом і замініть [імʼя].', 5000);
  });
  const showCopy = () => { const st = document.querySelector('.sticker'); if (!st) return; st.scrollIntoView({ block: 'center' }); st.classList.add('flash'); toast('Натисніть «Скопіювати повідомлення».', 5000); };

  // Порожнє місце внизу аркуша: спершу поради, потім рівномірні відступи між наборами.
  const MM = 3.7795;
  const bottom = body => [...body.children].reduce((h, c) => (getComputedStyle(c).position === 'absolute' || c.matches('.tips, .notes')) ? h : Math.max(h, c.offsetTop + c.offsetHeight), 0);
  const freeOf = body => { const w = body.querySelector(':scope > .tips'); return (w ? w.offsetTop - 5 * MM : body.clientHeight) - bottom(body); };
  function fill(bodies, s) {
    if (s.cls === 'cover') return;
    const tips = [...(s.tips || [])];
    bodies.forEach((body, k) => {
      const last = k === bodies.length - 1;
      if (freeOf(body) > 34 * MM && tips.length) {
        const wrap = document.createElement('div'); wrap.className = 'tips'; body.appendChild(wrap);
        while (tips.length) {
          const t = document.createElement('template'); t.innerHTML = tips[0]; const el = t.content.firstElementChild;
          wrap.appendChild(el);
          if (body.scrollHeight > body.clientHeight + 1 || freeOf(body) < 0) { el.remove(); break; }
          tips.shift();
          if (freeOf(body) < 30 * MM) break;
        }
        if (!wrap.children.length) wrap.remove();
      }
      if (s.spread && !last) {
        const bs = [...body.querySelectorAll(':scope > [data-b]')].slice(1), f = freeOf(body);
        if (bs.length && f > 4 * MM) bs.forEach(x => x.style.marginTop = Math.min(f / bs.length, 22 * MM) + 'px');
      } else if (freeOf(body) > 22 * MM) {
        const n = document.createElement('div'); n.className = 'notes'; n.innerHTML = '<div class="tag">Нотатки</div>' + '<i></i>'.repeat(30);
        const w = body.querySelector(':scope > .tips'); body.insertBefore(n, w);
      }
    });
  }
  function fit() {
    const w = $('#desk').clientWidth - 24, a4 = 793.7;
    document.documentElement.style.setProperty('--s', Math.min(1.25, w / a4).toFixed(4));
  }
  new ResizeObserver(fit).observe(document.body);

  // ---------- Редактор ----------
  const fld = (label, key, val, kind = 'input', wide = false) => `<label class="f${wide ? ' wide' : ''}">${label}${kind === 'textarea'
    ? `<textarea data-k="${key}">${esc(val)}</textarea>` : `<input data-k="${key}" value="${esc(val)}">`}</label>`;

  function editor() {
    const ed = $('#editor');
    if (!editing) { ed.innerHTML = ''; return; }
    const q = filter.toLowerCase();
    const prods = data.products.map((p, i) => [p, i]).filter(([p]) => !q || [p.name, p.brand, p.role, p.note].join(' ').toLowerCase().includes(q));
    ed.innerHTML = `
      <div class="ed"><div class="head-row"><h2>Засоби домашнього догляду · ${data.products.length}</h2>
        <input id="flt" type="search" placeholder="Пошук засобу" value="${esc(filter)}" aria-label="Пошук засобу"><button class="mini add" data-act="addProd">+ Додати засіб</button></div>
        <p class="hint">Позначте, у які набори входить засіб. Посилання — повна адреса, що починається з https://</p>
        ${prods.map(([p, i]) => `<div class="item"><div class="grid">
          ${fld('Назва', `products.${i}.name`, p.name)}${fld('Бренд', `products.${i}.brand`, p.brand)}${fld('Обʼєм', `products.${i}.volume`, p.volume)}
          <label class="f">Роль у наборі<select data-k="products.${i}.role">${ROLES.map(r => `<option${r === p.role ? ' selected' : ''}>${esc(r)}</option>`).join('')}</select></label>
          ${fld('Коротко: для чого (лише підтверджені властивості)', `products.${i}.note`, p.note, 'textarea', true)}
          ${fld('Посилання на товар (https://…)', `products.${i}.url`, p.url, 'input', true)}
        </div><div class="row">${data.sets.map(s => `<label class="chk"><input type="checkbox" data-set="${i}" value="${esc(s.id)}"${(p.sets || []).includes(s.id) ? ' checked' : ''}> Набір ${esc(s.letter)}</label>`).join('')}
          <button class="mini" data-act="up" data-i="${i}" aria-label="Вище">↑</button><button class="mini" data-act="down" data-i="${i}" aria-label="Нижче">↓</button>
          <button class="mini del" data-act="delProd" data-i="${i}">Видалити</button></div>
          ${(p.sets || []).length ? '' : '<p class="warn">Не обрано жодного набору — засіб буде лише у списку «Увесь домашній догляд» наприкінці памʼятки. Поставте галочку біля потрібного набору.</p>'}</div>`).join('') || '<p class="hint">Нічого не знайдено.</p>'}
      </div>
      <div class="ed"><h2>Загальне</h2><p class="hint">Зміни одразу видно на аркушах нижче. Не забудьте натиснути «Зберегти».</p><div class="grid">
        ${fld('Посилання на магазин / замовлення (https://…)', 'shopUrl', data.shopUrl, 'input', true)}
        ${fld('Повідомлення клієнту (кожен абзац — з нового рядка)', 'message', data.message, 'textarea', true)}
        ${fld('Питання про стан волосся (кожне — з нового рядка)', 'questions', data.questions, 'textarea', true)}
      </div></div>
      <div class="ed"><div class="head-row"><h2>Набори</h2><button class="mini add" data-act="addSet">+ Додати набір</button></div>
        ${data.sets.map((s, i) => `<div class="item"><div class="grid">
          ${fld('Літера', `sets.${i}.letter`, s.letter)}${fld('Назва', `sets.${i}.title`, s.title)}
          ${fld('Запит клієнта', `sets.${i}.ask`, s.ask, 'input', true)}${fld('Що перевірити перед пропозицією', `sets.${i}.check`, s.check, 'input', true)}
          ${fld('Ціна набору для клієнта (необовʼязково)', `sets.${i}.price`, s.price)}${fld('Подарунок / знижка — після затвердження', `sets.${i}.gift`, s.gift)}
        </div><div class="row"><button class="mini del" data-act="delSet" data-i="${i}">Видалити набір</button></div></div>`).join('')}
      </div>`;
  }

  let rt;
  const changed = () => { setDirty(true); clearTimeout(rt); rt = setTimeout(paginate, 250); };
  function setPath(path, v) { const k = path.split('.'); let o = data; while (k.length > 1) o = o[k.shift()]; o[k[0]] = v; }

  $('#editor').addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'flt') { filter = t.value; const pos = t.selectionStart; editor(); const n = $('#flt'); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.dataset.k) { setPath(t.dataset.k, t.value); changed(); }
  });
  $('#editor').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.set != null) { const p = data.products[+t.dataset.set]; p.sets = data.sets.filter(s => s.id === t.value ? t.checked : (p.sets || []).includes(s.id)).map(s => s.id); const y = scrollY; editor(); scrollTo(0, y); changed(); }
  });
  $('#editor').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const i = +b.dataset.i, P = data.products;
    switch (b.dataset.act) {
      case 'addProd': filter = ''; P.unshift({ id: uid(), name: '', brand: '', volume: '', role: 'Маска', note: '', url: '', sets: [] });
        editor(); changed(); { const n = document.querySelector('[data-k="products.0.name"]'); n.scrollIntoView({ block: 'center' }); n.focus(); } return;
      case 'delProd': if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Точно видалити?'; return; } P.splice(i, 1); break;
      case 'up': if (i > 0) [P[i - 1], P[i]] = [P[i], P[i - 1]]; break;
      case 'down': if (i < P.length - 1) [P[i + 1], P[i]] = [P[i], P[i + 1]]; break;
      case 'addSet': { const L = 'АБВГДЕЄЖЗИ'; data.sets.push({ id: uid(), letter: L[data.sets.length] || '•', title: 'Новий набір', ask: '', check: '', price: '', gift: '' }); break; }
      case 'delSet': if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Точно видалити?'; return; }
        { const id = data.sets[i].id; data.sets.splice(i, 1); P.forEach(p => p.sets = (p.sets || []).filter(x => x !== id)); } break;
    }
    editor(); changed();
  });

  const json = () => JSON.stringify(data, null, 1) + '\n';
  function setDirty(v) {
    dirty = v; $('#save').disabled = !v;
    $('#st').textContent = v ? 'Є незбережені зміни — натисніть «Зберегти»' : '';
    if (v) ls.set(DRAFT, JSON.stringify({ base: saved, data })); else ls.set(DRAFT, null);
  }
  function openEditor(on) {
    editing = on; $('#edit').textContent = editing ? 'Сховати редактор' : 'Редагувати';
    $('#save').hidden = !editing && !dirty; editor();
    if (editing) $('#editor').scrollIntoView({ behavior: 'smooth' });
  }
  $('#edit').onclick = () => openEditor(!editing);

  // Збереження: сайт статичний, тож дані потрапляють у spa/data.json через GitHub.
  const dlg = $('#savebox');
  $('#save').onclick = () => { $('#json').value = json(); dlg.hidden = false; $('#copy').focus(); };
  $('#close').onclick = () => { dlg.hidden = true; };
  $('#copy').onclick = async () => {
    const t = $('#json');
    try { await navigator.clipboard.writeText(t.value); }
    catch { t.focus(); t.select(); try { document.execCommand('copy'); } catch {} }
    $('#copy').textContent = 'Скопійовано ✓';
  };
  $('#done').onclick = () => { $('#draftbar').hidden = true; saved = json(); ls.set('spa-pending', saved); setDirty(false); dlg.hidden = true; toast('Готово. Сайт оновиться за 1–2 хвилини — потім оновіть сторінку.', 8000); };
  $('#discard').onclick = async () => { ls.set(DRAFT, null); location.reload(); };

  // PDF: кожен аркуш — картинка A4, посилання лишаються клікабельними.
  $('#pdf').onclick = async () => {
    if (!window.html2canvas || !window.jspdf) { toast('Не вдалося завантажити модуль PDF. Перевірте інтернет і оновіть сторінку.', 6000); return; }
    const btn = $('#pdf'); btn.disabled = true;
    try {
      document.body.classList.add('exporting'); document.querySelectorAll('.copybtn').forEach(x => x.textContent = 'Скопіювати повідомлення'); document.querySelectorAll('.flash').forEach(x => x.classList.remove('flash')); await document.fonts.ready;
      const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
      const pages = [...document.querySelectorAll('.page')];
      for (let i = 0; i < pages.length; i++) {
        $('#st').textContent = `PDF: аркуш ${i + 1} з ${pages.length}`;
        const pg = pages[i], c = await html2canvas(pg, { scale: 2, backgroundColor: null, logging: false });
        if (i) pdf.addPage();
        pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
        const r = pg.getBoundingClientRect(), k = 210 / r.width;
        pg.querySelectorAll('a[href^="https://"]').forEach(a => { const q = a.getBoundingClientRect(); pdf.link((q.left - r.left) * k, (q.top - r.top) * k, q.width * k, q.height * k, { url: a.href }); });
      }
      document.body.classList.remove('exporting'); $('#st').textContent = dirty ? 'Є незбережені зміни' : '';
      pdf.save('Зимовий SPA-ритуал — памʼятка для майстра.pdf');
    } catch (err) { toast('Не вдалося створити PDF. Спробуйте ще раз.'); }
    finally { document.body.classList.remove('exporting'); btn.disabled = false; if (!dirty) $('#st').textContent = ''; }
  };

  async function boot() {
    try { const r = await fetch('data.json', { cache: 'no-store' }); if (!r.ok) throw 0; data = await r.json(); }
    catch { $('#desk').innerHTML = '<p style="padding:20px">Не вдалося завантажити памʼятку. Оновіть сторінку.</p>'; return; }
    saved = json();
    let draft = null; try { draft = JSON.parse(ls.get(DRAFT)); } catch {}
    if (draft && draft.data) {
      if (JSON.stringify(draft.data, null, 1) + '\n' === saved) ls.set(DRAFT, null);
      else { data = draft.data; dirty = true; $('#draftbar').hidden = false; }
    }
    if (ls.get('spa-pending') && ls.get('spa-pending') !== saved) $('#st').textContent = 'Чекаємо, поки GitHub оновить сайт…';
    else ls.set('spa-pending', null);
    paginate(); document.fonts.ready.then(paginate);
    const want = location.hash === '#edit' || dirty;
    $('#edit').hidden = !want;
    if (dirty) { $('#save').hidden = false; $('#save').disabled = false; $('#st').textContent = 'Є незбережені зміни — натисніть «Зберегти»'; }
    if (location.hash === '#edit') openEditor(true);
    if (location.hash === '#copy') setTimeout(showCopy, 300);
  }
  addEventListener('hashchange', () => { if (location.hash === '#edit') { $('#edit').hidden = false; openEditor(true); } if (location.hash === '#copy') showCopy(); });
  boot();
}
