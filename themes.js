/* =====================================================================================
   КОВЧЕГ · themes.js — выбор оформления читателя. Заведён 30.10.2026 (этап Б1 тем оформления).
   Пара к themes.css. Подключается в <head> КАЖДОЙ страницы сайта двумя одинаковыми строками,
   последними перед </head> — после style.css и местного <style> страницы:
       <link rel="stylesheet" href="../themes.css">
       <script src="../themes.js"></script>
   (в корне сайта — без «../»). Без этих строк страница в теме не откроется — их проверяет ark_check.js.

   Что делает. До первой отрисовки ставит на <html> пометки выбора читателя — data-theme="graphite"
   и т. п. — из памяти браузера: localStorage, ключ kovcheg.look, вид {"theme":"graphite"}. Пометки
   нет — стандартный вид сайта (к нему themes.css добавляет утверждённые правки «Стандартного»).
   Память недоступна (частный режим, иногда с флешки) — открывается вид по умолчанию, ошибки нет.
   На главной строит у кнопки [data-look-btn] список «Оформление»: выбор сразу меняет вид страницы
   и запоминается для всех страниц сайта.

   КАК ДОБАВИТЬ ТЕМУ: блок html[data-theme="имя"]{…} в themes.css, образец её цветов там же (раздел
   «Образцы тем»), строка в списке «Тема» ниже. Страницы сайта не правятся.
   КАК УДАЛИТЬ ТЕМУ: убрать её строку ниже, её блок и образец в themes.css. У кого она была выбрана,
   откроется вид по умолчанию: выбор, которого нет в списке, не применяется.
   ТЕМА ПО УМОЛЧАНИЮ — поле def списка «Тема»: '' — стандартный вид (решение владельца 30.10.2026).
   ДРУГИЕ ПЕРЕКЛЮЧАТЕЛИ — шрифт, крупный текст — ещё один список в LISTS со своей пометкой (data-font,
   data-size…) и правила в themes.css; кнопка и страницы не правятся, список появится в «Оформлении» сам.
   Внутреннее имя (id) после выхода на сайт не менять: у выбравших выбор сбросится на вид по умолчанию.
   ===================================================================================== */
(function () {
  'use strict';
  var KEY = 'kovcheg.look';
  var LISTS = [
    { key: 'theme', attr: 'data-theme', title: 'Тема', def: '',
      items: [
        { id: '',         name: 'Стандартный', note: 'стартовый' },
        { id: 'graphite', name: 'Графит',      note: 'серый, спокойный' },
        { id: 'graphite-green', name: 'Графит зелёный', note: 'с зелёным оттенком и сеткой' },  /* 30.10.2026, этап Б3 */
        { id: 'signal',   name: 'Сигнал',      note: 'битый экран / яркое солнце' },        /* 30.10.2026, этап Б3 */
        { id: 'military', name: 'М.Г',         note: 'оливковая сталь' },                   /* 30.10.2026, этап Б3; на этапе А — «Милитари-гейм» */
        { id: 'kids',     name: 'Лёгкий',      note: 'детский' }                            /* 01.11.2026, этап Б3; на этапе А — «Детский» */
      ] }
    /* Образец следующего списка (шрифт — решение владельца не принято):
    , { key: 'font', attr: 'data-font', title: 'Шрифт', def: '',
        items: [ { id: '', name: 'Как в теме' }, { id: 'large', name: 'Простой крупный' } ] } */
  ];

  var root = document.documentElement;
  var mem = null;                         /* выбор, если память браузера не пишет (частный режим и т. п.) */
  function read() {
    try {
      var o = JSON.parse(window.localStorage.getItem(KEY) || '{}');
      return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
    } catch (e) { return {}; }
  }
  function load() { return mem || read(); }
  function save(o) {
    try { window.localStorage.setItem(KEY, JSON.stringify(o)); mem = null; }
    catch (e) { mem = o; }
  }
  function has(list, v) {
    for (var i = 0; i < list.items.length; i++) if (list.items[i].id === v) return true;
    return false;
  }
  function current(list, o) { var v = o[list.key]; return (typeof v === 'string' && has(list, v)) ? v : list.def; }
  function apply(o) {
    for (var i = 0; i < LISTS.length; i++) {
      var L = LISTS[i], v = current(L, o);
      if (v) { if (root.getAttribute(L.attr) !== v) root.setAttribute(L.attr, v); }
      else if (root.hasAttribute(L.attr)) root.removeAttribute(L.attr);
    }
  }
  var sync = function () {};
  apply(load());

  /* выбор сменили в другой вкладке; страница вернулась кнопкой «Назад» из памяти браузера */
  window.addEventListener('storage', function (e) { if (e.key === KEY) { mem = null; apply(load()); sync(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { apply(load()); sync(); } });

  /* ---------- список «Оформление» у кнопки [data-look-btn] (сейчас — только на главной) ---------- */
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function mount(btn) {
    var box = btn.parentNode;               /* обёртка .look: кнопка и список под ней */
    var panel = h('div', 'look-panel');
    panel.id = 'lookPanel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Оформление');
    var head = h('div', 'look-head');
    head.appendChild(h('span', 'look-title', 'Оформление'));
    var close = h('button', 'look-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Закрыть');
    head.appendChild(close);
    panel.appendChild(head);
    var inputs = [];
    LISTS.forEach(function (L, n) {
      var sec = h('div', 'look-sec');
      sec.setAttribute('role', 'radiogroup');
      var cap = h('div', 'look-cap', L.title);
      cap.id = 'lookCap' + n;
      sec.setAttribute('aria-labelledby', cap.id);
      sec.appendChild(cap);
      L.items.forEach(function (it) {
        var row = h('label', 'look-opt');
        var inp = h('input');
        inp.type = 'radio';
        inp.name = 'look-' + L.key;
        inp.value = it.id;
        row.appendChild(inp);
        if (L.key === 'theme') {
          var sw = h('span', 'look-sw');
          sw.setAttribute('data-sw', it.id);
          sw.setAttribute('aria-hidden', 'true');
          for (var k = 0; k < 4; k++) sw.appendChild(h('i'));
          row.appendChild(sw);
        }
        var tx = h('span', 'look-tx');
        tx.appendChild(h('span', 'look-name', it.name));
        if (it.note) tx.appendChild(h('span', 'look-note', it.note));
        row.appendChild(tx);
        sec.appendChild(row);
        inputs.push({ el: inp, list: L });
        inp.addEventListener('change', function () {
          if (!inp.checked) return;
          var o = load();
          o[L.key] = it.id;
          save(o);
          apply(o);
        });
      });
      panel.appendChild(sec);
    });
    box.appendChild(panel);
    sync = function () {
      var o = load();
      inputs.forEach(function (x) { x.el.checked = current(x.list, o) === x.el.value; });
    };
    function show(v) {
      panel.hidden = !v;
      btn.setAttribute('aria-expanded', v ? 'true' : 'false');
      if (v) sync();
    }
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', panel.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () { show(panel.hidden); });
    close.addEventListener('click', function () { show(false); btn.focus(); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && !panel.hidden) { show(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !box.contains(e.target)) show(false);
    });
  }
  function init() {
    var btn = document.querySelector('[data-look-btn]');
    if (btn && !document.getElementById('lookPanel')) mount(btn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.KovchegLook = {
    lists: LISTS,
    get: function (key) {
      for (var i = 0; i < LISTS.length; i++) if (LISTS[i].key === key) return current(LISTS[i], load());
      return null;
    },
    set: function (key, value) {
      var o = load();
      o[key] = value;
      save(o);
      apply(o);
      sync();
    }
  };
})();
