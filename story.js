/* Content is kept separate from the reader runtime. Every line has a stable id. */
window.STORY = {
  characters: {
    nika: {
      name: "Ника", role: "курьер", portrait: "assets/nika.png", tone: "cyan",
      expressions: {
        neutral: "assets/nika-neutral.png", happy: "assets/nika-happy.png", worried: "assets/nika-worried.png", surprised: "assets/nika-surprised.png", determined: "assets/nika-determined.png"
      }
    },
    mira: {
      name: "Мира", role: "бариста", portrait: "assets/mira.png", tone: "amber",
      expressions: {
        neutral: "assets/mira-neutral.png", happy: "assets/mira-happy.png", worried: "assets/mira-worried.png", surprised: "assets/mira-surprised.png", determined: "assets/mira-determined.png"
      }
    },
    lev: { name: "Лев", role: "механик", portrait: "assets/lev.svg", tone: "slate" },
    control: { name: "Город", role: "автоматическая диспетчерская", portrait: "", tone: "amber" }
  },
  nodes: {
    intro: {
      location: "Площадь", locationId: "square", time: "08:00", title: "Город просыпается дважды", atmosphere: "Светофор щёлкает, хотя улица ещё пуста.", characters: ["nika"],
      lines: [
        { id: "intro-001", speaker: "nika", text: "На экране уличных часов появляется одно и то же число. Восемь ноль-ноль." },
        { id: "intro-002", speaker: "nika", text: "Где-то в соседнем квартале звонит телефон, который никто не поднимает." }
      ],
      choices: [
        { id: "intro-clock", label: "Проверить часы", target: "square-clock", effect: { clue: "Часы на площади отстают ровно на десять минут." } },
        { id: "intro-cafe", label: "Позвонить в кафе «Север»", target: "cafe-call", effect: { flag: "calledCafe" } },
        { id: "intro-stop", label: "Пойти к остановке", target: "stop", effect: {} }
      ]
    },
    "square-clock": {
      location: "Площадь", locationId: "square", time: "08:01", title: "Отставание в десять минут", atmosphere: "Под стеклом часов виден чужой почерк.", characters: ["nika"],
      lines: [
        { id: "clock-001", speaker: "nika", text: "Секундная стрелка дёргается назад. Под стеклом часов лежит тонкая полоска бумаги с адресом старой диспетчерской." },
        { id: "clock-002", speaker: "nika", text: "Кто-то написал адрес заранее. Или оставил его в прошлом цикле." }
      ],
      choices: [
        { id: "clock-remember", label: "Запомнить адрес", target: "workshop", effect: { flag: "hasAddress", clue: "Адрес старой диспетчерской найден под стеклом часов." } },
        { id: "clock-leave", label: "Оставить бумагу на месте", target: "cafe", effect: {} }
      ]
    },
    "cafe-call": {
      location: "Площадь", locationId: "square", time: "08:02", title: "Гудки до начала дня", atmosphere: "Трубка отвечает голосом из следующего цикла.", characters: ["nika"],
      lines: [
        { id: "call-001", speaker: "nika", text: "В трубке слышен ваш собственный голос. Он говорит только одну фразу: «Не трать третий цикл на доверие»." },
        { id: "call-002", speaker: "nika", text: "Связь обрывается до того, как вы успеваете спросить, кто говорит." }
      ],
      choices: [
        { id: "call-note", label: "Записать фразу", target: "cafe", effect: { flag: "heardWarning", clue: "Телефон предупреждает о третьем цикле." } },
        { id: "call-return", label: "Положить трубку", target: "intro", effect: {} }
      ]
    },
    cafe: {
      location: "Кафе «Север»", locationId: "cafe", time: "08:03", title: "Кофе для человека, которого нет", atmosphere: "Бариста уже знает, что вы закажете.", characters: ["nika", "mira"],
      lines: [
        { id: "cafe-001", speaker: "mira", text: "Мира ставит чашку на стойку до того, как вы успеваете заговорить. На блюдце лежит сложенная записка." },
        { id: "cafe-002", speaker: "mira", text: "«Не позволяй автобусу тронуться». Почерк кажется знакомым, но Мира смотрит на вас так, будто видит впервые." }
      ],
      choices: [
        { id: "cafe-ask", label: "Спросить о записке", target: "cafe-note", effect: { flag: "talkedMira", clue: "Мира помнит содержание записки, хотя не помнит автора." } },
        { id: "cafe-hide", label: "Спрятать записку", target: "stop", effect: { flag: "hasNote" } },
        { id: "cafe-leave", label: "Выйти на улицу", target: "stop", effect: {} }
      ]
    },
    "cafe-note": {
      location: "Кафе «Север»", locationId: "cafe", time: "08:04", title: "Почерк из будущего", atmosphere: "Утро повторяется, а память остаётся урывками.", characters: ["nika", "mira"],
      lines: [
        { id: "note-001", speaker: "mira", text: "Мира смотрит на записку дольше, чем нужно. Потом говорит, что видела эту сцену уже дважды." },
        { id: "note-002", speaker: "mira", text: "— Если ты снова спросишь про диспетчерскую, я отвечу иначе. Попробуй не спрашивать напрямую." }
      ],
      choices: [
        { id: "note-stop", label: "Пойти к остановке", target: "stop", effect: {} },
        { id: "note-workshop", label: "Спросить о мастерской", target: "workshop", effect: { flag: "knowsWorkshop", clue: "Мира знает, что диспетчерская находится за мастерской." } }
      ]
    },
    stop: {
      location: "Остановка", locationId: "stop", time: "08:06", title: "Автобус без маршрута", atmosphere: "Номер на табло меняется, когда вы моргаете.", characters: ["nika", "lev"],
      lines: [
        { id: "stop-001", speaker: "lev", text: "Лев смотрит на табло и держит ладонь на кнопке остановки. Он говорит, что автобус уже проезжал здесь сегодня." },
        { id: "stop-002", speaker: "lev", text: "На его телефоне 07:50. На уличных часах 08:06. Оба прибора уверены в себе." }
      ],
      choices: [
        { id: "stop-note", label: "Показать записку", target: "stop-warning", condition: { flag: "hasNote" }, effect: { flag: "warnedLev", clue: "Лев узнаёт почерк диспетчера, который исчез прошлой зимой." } },
        { id: "stop-time", label: "Спросить о времени на телефоне", target: "stop-clock", effect: { flag: "knowsTime", clue: "Телефон Льва показывает время следующего цикла." } },
        { id: "stop-square", label: "Вернуться на площадь", target: "intro", effect: {} }
      ]
    },
    "stop-warning": {
      location: "Остановка", locationId: "stop", time: "08:07", title: "Автобус ждёт разрешения", atmosphere: "На табло вместо номера появляется слово «СЕЙЧАС». ", characters: ["nika", "lev"],
      lines: [
        { id: "warning-001", speaker: "lev", text: "Лев нажимает кнопку, но автобус не двигается. Где-то вдалеке звенит тот же телефон." },
        { id: "warning-002", speaker: "lev", text: "— Если диспетчерская не даст сигнал, автобус будет ждать до следующего утра. Только следующего утра у нас нет." }
      ],
      choices: [
        { id: "warning-workshop", label: "Бежать к диспетчерской", target: "workshop", effect: { flag: "ranToControl" } },
        { id: "warning-watch", label: "Остаться и наблюдать", target: "stop", effect: { flag: "watchedBus", clue: "Автобус не может уехать до сигнала из диспетчерской." } }
      ]
    },
    "stop-clock": {
      location: "Остановка", locationId: "stop", time: "08:07", title: "Время на чужом телефоне", atmosphere: "Экран телефона отражает небо, которого ещё нет.", characters: ["nika", "lev"],
      lines: [
        { id: "clock-phone-001", speaker: "lev", text: "На экране Льва 07:50. Когда вы просите показать секунды, телефон перезапускается и показывает 08:06." },
        { id: "clock-phone-002", speaker: "lev", text: "— Я тебе верю. Но город обычно не любит, когда ему верят без доказательств." }
      ],
      choices: [
        { id: "clock-trust", label: "Попросить Льва ждать сигнала", target: "workshop", effect: { flag: "trustedLev", clue: "Лев согласился ждать сигнала вместе с Никой." } },
        { id: "clock-cafe", label: "Пойти в кафе за объяснением", target: "cafe", effect: {} }
      ]
    },
    workshop: {
      location: "Мастерская", locationId: "workshop", time: "08:08", title: "Секунда до перезапуска", atmosphere: "Внутри все часы идут в обратную сторону.", characters: ["nika", "lev"],
      lines: [
        { id: "workshop-001", speaker: "lev", text: "В мастерской пахнет пылью и озоном. На стене висит схема города. Один маршрут обведён янтарным карандашом." },
        { id: "workshop-002", speaker: "lev", text: "Линия заканчивается у старой диспетчерской. Под ней стоит подпись: «Первое решение принадлежит тому, кто помнит» ." }
      ],
      choices: [
        { id: "workshop-map", label: "Изучить схему", target: "workshop-map", effect: { flag: "sawMap", clue: "Все маршруты сходятся у старой диспетчерской в 08:10." } },
        { id: "workshop-ask", label: "Спросить, кто рисовал маршрут", target: "workshop-map", effect: { flag: "askedWorkshop" } },
        { id: "workshop-stop", label: "Вернуться на остановку", target: "stop", effect: {} }
      ]
    },
    "workshop-map": {
      location: "Мастерская", locationId: "workshop", time: "08:09", title: "Схема, которой не должно быть", atmosphere: "Под слоем карандаша проступает вторая схема.", characters: ["nika", "lev"],
      lines: [
        { id: "map-001", speaker: "nika", text: "На второй схеме отмечены ваши шаги. Последняя отметка стоит у двери диспетчерской." },
        { id: "map-002", speaker: "nika", text: "Внизу приписка чужим почерком: «Когда вспомнишь первый выбор, дверь откроется»." }
      ],
      choices: [
        { id: "map-control", label: "Открыть дверь диспетчерской", target: "control", effect: { flag: "foundControl" } },
        { id: "map-square", label: "Запомнить схему и вернуться", target: "intro", effect: {} }
      ]
    },
    control: {
      location: "Диспетчерская", locationId: "workshop", time: "08:10", title: "Кто нажимает на паузу", atmosphere: "За дверью работает только один монитор.", characters: ["nika", "control"],
      lines: [
        { id: "control-001", speaker: "control", text: "На мониторе видно весь город. В центре — кнопка перезапуска. Рядом мигает строка: «Петля держится на том, что никто не помнит первое решение»." },
        { id: "control-002", speaker: "nika", text: "Вы вспоминаете утро до первого цикла. Вы выбрали пройти мимо телефона. Теперь у вас есть шанс выбрать иначе." }
      ],
      choices: [
        { id: "control-restart", label: "Нажать кнопку перезапуска", target: "cycle-reset", effect: {} },
        { id: "control-save", label: "Сохранить запись и уйти", target: "intro", effect: { flag: "savedRecord", clue: "Причина петли связана с первым решением Ники." } }
      ]
    }
  },
  endings: {
    dawn: { location: "Диспетчерская", time: "08:10", title: "Город отпускает утро", atmosphere: "Светофор впервые переключается сам.", characters: ["nika", "mira", "lev"], speaker: "nika", text: "Вы нажимаете кнопку только один раз. Город вздыхает и продолжает движение. Восемь десять остаётся в прошлом." },
    witness: { location: "Площадь", time: "08:10", title: "Кто-то всё-таки помнит", atmosphere: "Мира смотрит на часы и называет правильное время.", characters: ["nika", "mira", "lev"], speaker: "mira", text: "Вы не нашли всех ответов, но Мира и Лев помнят достаточно, чтобы начать следующий день вместе с вами." },
    loop: { location: "Площадь", time: "08:00", title: "Пауза продолжается", atmosphere: "На табло снова появляется 08:00.", characters: ["nika"], speaker: "nika", text: "Петля не сломалась. Однако теперь вы знаете, где искать. Иногда память — это тоже начало." }
  }
};

// Expression direction is data, so the renderer can swap a portrait without changing story logic.
window.STORY.expressionPlan = {
  intro: { node: { nika: "neutral" }, lines: { "intro-001": "neutral", "intro-002": "worried" } },
  "square-clock": { node: { nika: "worried" }, lines: { "clock-001": "surprised", "clock-002": "worried" } },
  "cafe-call": { node: { nika: "worried" }, lines: { "call-001": "surprised", "call-002": "determined" } },
  cafe: { node: { nika: "neutral", mira: "happy" }, lines: { "cafe-001": "happy", "cafe-002": "surprised" } },
  "cafe-note": { node: { nika: "worried", mira: "worried" }, lines: { "note-001": "worried", "note-002": "determined" } },
  stop: { node: { nika: "worried", lev: "neutral" }, lines: { "stop-001": "worried", "stop-002": "surprised" } },
  "stop-warning": { node: { nika: "determined", lev: "worried" }, lines: { "warning-001": "surprised", "warning-002": "worried" } },
  "stop-clock": { node: { nika: "worried", lev: "surprised" }, lines: { "clock-phone-001": "surprised", "clock-phone-002": "determined" } },
  workshop: { node: { nika: "determined", lev: "neutral" }, lines: { "workshop-001": "neutral", "workshop-002": "worried" } },
  "workshop-map": { node: { nika: "surprised", lev: "worried" }, lines: { "map-001": "surprised", "map-002": "determined" } },
  control: { node: { nika: "determined" }, lines: { "control-001": "surprised", "control-002": "determined" } }
};

for (const [nodeId, plan] of Object.entries(window.STORY.expressionPlan)) {
  const node = window.STORY.nodes[nodeId];
  if (!node) continue;
  node.expressions = plan.node || {};
  for (const line of node.lines || []) if (plan.lines?.[line.id]) line.expression = plan.lines[line.id];
}

for (const [endingId, ending] of Object.entries(window.STORY.endings)) {
  ending.expressions = endingId === "dawn" ? { nika: "happy", mira: "happy", lev: "neutral" } : endingId === "witness" ? { nika: "happy", mira: "determined", lev: "happy" } : { nika: "worried" };
}
