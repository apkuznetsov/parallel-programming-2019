'use strict';
/* EN/RU dictionary + toggle. All page copy lives here; index.html carries data-i18n keys. */

const I18N_D = {
  en: {
    'hero.subtitle': 'Course lab assignments (2020–2024): a hands-on study of parallel-process interaction models — shared memory, locks and conditions, task portfolios — plus cache-aware algorithms and thread-pool engineering in a real-time simulation.',
    'cta.repo': 'View on GitHub',
    'demo.title': 'Live demo — N-body in the browser',
    'demo.intro': 'A browser sibling of lab 06: every pair of bodies pulls every other with softened Newtonian gravity, advanced by a leapfrog scheme. Each Web Worker owns a contiguous range of bodies and accumulates its own force partials; the main thread reduces them in fixed range order — so the simulation is bitwise independent of thread scheduling, exactly like the Java original.',
    'demo.hint': 'Drag the sliders: change the scene, the number of bodies, the size of the fixed thread pool — then run the benchmark to see where the speedup stops and why.',
    'demo.benchTitle': 'Thread scaling on this machine',
    'ctrl.preset': 'Scene',
    'ctrl.bodies': 'Bodies',
    'ctrl.threads': 'Threads',
    'ctrl.speed': 'Steps/frame',
    'ctrl.trails': 'Trails',
    'btn.run': 'Run benchmark',
    'btn.reset': 'New seed',
    'play': 'Play', 'pause': 'Pause',
    'perStep': 'compute per step', 'energyDrift': 'energy drift',
    'benchRunning': 'Measuring…', 'benchThreads': 'Threads', 'benchMs': 'ms / step', 'benchSpeedup': 'Speedup',
    'benchNote': 'Same seeded disk scene, 1000 bodies, 60 timed steps per configuration. Workers receive state by message (SharedArrayBuffer needs COOP/COEP headers that GitHub Pages cannot set), so per-step copies cap the speedup — a nice lesson in synchronization overhead.',
    'preset.eight': 'Figure-eight choreography',
    'preset.binary': 'Binary + circumbinary disk',
    'preset.disk': 'Differentially rotating disk',
    'preset.rings': 'Counter-rotating rings',
    'preset.collide': 'Cluster collision',
    'preset.cloud': 'Random cloud',
    'gallery.title': 'Gallery — rendered by the Java engine',
    'gallery.note': 'Five scenes were produced by lab 06 itself; the cloud is rendered by the live browser twin above — the same engine ported to JavaScript, deterministic to the bit. Velocities are analytic or virialized (circular Keplerian speed, virialized dispersion, Chenciner–Montgomery choreography).',
    'g.disk': 'Differentially rotating dust disk — spiral winding',
    'g.rings': 'Counter-rotating rings around a core',
    'g.binary': 'Equal-mass binary + circumbinary disk',
    'g.collide': 'Collision of two star clusters (tidal tails)',
    'g.eight': 'Figure-eight: three-body choreography',
    'g.cloud': 'Random cloud: gravitational collapse and bounce — rendered by the JS twin (Web Workers)',
    'labs.title': 'The six labs',
    'labs.sub': 'Each card links to the lab’s own README: task, build commands, synchronization details and notes on what was fixed during the refactoring pass.',
    'lab1.t': 'Static vs dynamic arrays',
    'lab1.d': 'Allocation locality and function-call overhead, measured with std::chrono; four CMake executables, portable from MSVC-only code.',
    'lab2.t': 'Block matrix multiplication',
    'lab2.d': 'Recursive quadrant divide-and-conquer and transpose-multiply kernels on .NET 8, unified into one generic INumber<T> class.',
    'lab3.t': 'Producer–consumer',
    'lab3.d': 'Array copy through a ring buffer guarded by a ReentrantLock with two conditions; a chunked System.arraycopy baseline shows the cost of per-element synchronization.',
    'lab4.t': 'File diff',
    'lab4.d': 'Line-by-line comparison through a three-thread read/compare pipeline with turn-taking conditions.',
    'lab5.t': 'Finding primes',
    'lab5.d': 'Shared sorted buffer of found primes with a coverage barrier: before testing y, every thread below √y must have advanced past √y.',
    'lab6.t': 'N-body problem',
    'lab6.d': 'The main lab: per-thread force accumulators, deterministic fixed-order reduction and a fixed pool driving a Swing simulation. The demo above is its JavaScript twin.',
    'labs.source': 'Source →',
    'build.title': 'Run it yourself',
    'build.note': 'Every lab is self-contained in its directory — no third-party dependencies anywhere in the repository.',
    'build.full': 'Full requirements and commands in the README',
    'footer.license': 'Released under the Apache-2.0 license',
    'footer.site': 'Static site, no frameworks: plain HTML, CSS and JavaScript in /docs, served by GitHub Pages.',
  },
  ru: {
    'hero.subtitle': 'Лабораторные работы курса (2020–2024): модели взаимодействия параллельных процессов на практике — общая память, блокировки и условия, портфели задач — плюс кэш-ориентированные алгоритмы и инженерия пула потоков в симуляции реального времени.',
    'cta.repo': 'Смотреть на GitHub',
    'demo.title': 'Живое демо — N-body в браузере',
    'demo.intro': 'Браузерный близнец лабы 06: каждая пара тел притягивается по ньютоновской гравитации со смягчением, интегрирование — схемой leapfrog. Каждый Web Worker владеет непрерывным диапазоном тел и копит собственные частичные силы; главный поток складывает их в фиксированном порядке диапазонов — результат не зависит от планирования потоков, побитово, как в оригинале на Java.',
    'demo.hint': 'Двигайте ползунки: сцена, число тел, размер фиксированного пула потоков — затем запустите бенчмарк и посмотрите, где ускорение упирается в потолок и почему.',
    'demo.benchTitle': 'Масштабирование по потокам на этой машине',
    'ctrl.preset': 'Сцена',
    'ctrl.bodies': 'Тела',
    'ctrl.threads': 'Потоки',
    'ctrl.speed': 'Шагов/кадр',
    'ctrl.trails': 'Шлейфы',
    'btn.run': 'Запустить бенчмарк',
    'btn.reset': 'Новый seed',
    'play': 'Пуск', 'pause': 'Пауза',
    'perStep': 'вычисление за шаг', 'energyDrift': 'дрейф энергии',
    'benchRunning': 'Замеряю…', 'benchThreads': 'Потоки', 'benchMs': 'мс / шаг', 'benchSpeedup': 'Ускорение',
    'benchNote': 'Одна и та же seed-сцена диска, 1000 тел, по 60 засечённых шагов на конфигурацию. Воркеры получают состояние сообщениями (SharedArrayBuffer требует COOP/COEP-заголовков, которые GitHub Pages выставить не может), поэтому копирование состояния ограничивает ускорение — наглядный урок про накладные расходы синхронизации.',
    'preset.eight': 'Хореография «восьмёрка»',
    'preset.binary': 'Двойная звезда + околодвойной диск',
    'preset.disk': 'Дифференциально вращающийся диск',
    'preset.rings': 'Встречно вращающиеся кольца',
    'preset.collide': 'Столкновение скоплений',
    'preset.cloud': 'Случайное облако',
    'gallery.title': 'Галерея — рендеры Java-движка',
    'gallery.note': 'Пять сцен отрисованы самой лабораторией 06; облако — рендер живого браузерного близнеца выше: тот же движок, портированный на JavaScript, детерминированный до бита. Скорости аналитические либо вириализованные (круговая кеплеровская, вириализованный разброс, хореография Шарена–Монгомери).',
    'g.disk': 'Дифференциально вращающийся пылевой диск — закручивание в спираль',
    'g.rings': 'Встречно вращающиеся кольца вокруг ядра',
    'g.binary': 'Компоненты равной массы + околодвойной диск',
    'g.collide': 'Столкновение двух звёздных скоплений (приливные хвосты)',
    'g.eight': 'Восьмёрка: трёхтельная хореография',
    'g.cloud': 'Случайное облако: гравитационный коллапс и отскок — рендер JS-близнеца (Web Workers)',
    'labs.title': 'Шесть лабораторных',
    'labs.sub': 'Каждая карточка ведёт в README лабы: задание, команды сборки, детали синхронизации и заметки о том, что было исправлено при рефакторинге.',
    'lab1.t': 'Статический против динамического массива',
    'lab1.d': 'Локальность аллокаций и накладные расходы вызовов функций, замер std::chrono; четыре исполняемых файла CMake, код портирован с MSVC-only.',
    'lab2.t': 'Блочное умножение матриц',
    'lab2.d': 'Рекурсивное деление на квадранты и транспонированное умножение на .NET 8, сведённые в один generic-класс на INumber<T>.',
    'lab3.t': 'Производитель–потребитель',
    'lab3.d': 'Копирование массива через кольцевой буфер под ReentrantLock с двумя условиями; базлайн chunked-копированием System.arraycopy показывает цену поэлементной синхронизации.',
    'lab4.t': 'Построчный diff файлов',
    'lab4.d': 'Построчное сравнение трёхпоточным конвейером чтения/сравнения с передачей хода через условия.',
    'lab5.t': 'Поиск простых чисел',
    'lab5.d': 'Общий отсортированный буфер найденных простых с барьером покрытия: перед проверкой y каждый поток ниже √y обязан продвинуться за √y.',
    'lab6.t': 'Задача N тел',
    'lab6.d': 'Главная лаба: перепоточные аккумуляторы сил, детерминированная редукция в фиксированном порядке и фиксированный пул в Swing-симуляции. Демо выше — её близнец на JavaScript.',
    'labs.source': 'Исходники →',
    'build.title': 'Запустите сами',
    'build.note': 'Каждая лаба самодостатонна в своей директории — во всём репозитории нет сторонних зависимостей.',
    'build.full': 'Полные требования и команды — в README',
    'footer.license': 'Лицензия Apache-2.0',
    'footer.site': 'Статический сайт без фреймворков: чистые HTML, CSS и JavaScript в /docs, отдаёт GitHub Pages.',
  },
};

(function () {
  let lang = 'en';
  try { lang = localStorage.getItem('pp2019-lang') || 'en'; } catch (e) { /* private mode */ }

  function t(key) {
    return (I18N_D[lang] && I18N_D[lang][key]) || I18N_D.en[key] || key;
  }

  // Counted noun: English pair, Russian [one, few, many] forms.
  function pl(n, en1, enN, ru) {
    if (lang === 'ru') {
      const m10 = n % 10, m100 = n % 100;
      return ru[m10 === 1 && m100 !== 11 ? 0 : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) ? 1 : 2];
    }
    return n === 1 ? en1 : enN;
  }

  function apply(l) {
    if (l) lang = l;
    try { localStorage.setItem('pp2019-lang', lang); } catch (e) { /* ignore */ }
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPh);
    });
    document.querySelectorAll('.lang-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.lang === lang);
    });
    window.dispatchEvent(new Event('langchange'));
  }

  window.I18N = { t, pl, apply, get lang() { return lang; } };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.lang-btn');
    if (b) apply(b.dataset.lang);
  });

  // Deferred scripts run while readyState is 'interactive': applying right
  // away would skip the options app.js creates afterwards. DOMContentLoaded
  // fires after every defer script, so elements — static or JS-made — exist.
  if (document.readyState === 'complete') {
    apply();
  } else {
    document.addEventListener('DOMContentLoaded', () => apply());
  }
})();
