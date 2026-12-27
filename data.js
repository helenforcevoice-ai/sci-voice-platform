/* ============================================================================
   СЛОЙ ДАННЫХ И КОНФИГУРАЦИИ (ES6 Module: data.js)
   © 2026 Елена Безгласная | Лицензия CC BY-NC-ND 4.0
============================================================================ */
export const CONFIG = {
  STORAGE_KEY: "golos_uchenogo_mvp_v2",
  MIN_POST_CHARS: 150, // Защита от «сырых» пустых заметок
  GOOGLE_SHEETS_CSV: {
    PROJECTS: "",
    EXPERTS: "",
    PUBLICATIONS: "",
    COMMENTS: ""
  },
  PREFILLED_FORMS: {
    NEW_PROJECT: "https://google.com",
    NEW_POST: "https://google.com",
    NEW_COMMENT: "https://google.com",
    EVAL_360: "https://google.com"
  }
};

export const DEFAULT_DATA = {
  users: [
    {
      id: "test@example.ru",
      fullName: "Тестович Тест Тестович",
      role: "team",
      specialty: "Product Manager / Исследователь",
      careerStatus: "Открыт к предложениям",
      verified: true,
      avatarUrl: "", // Если вставить ссылку на фото, заглушка ТестТТ заменится на фото
      skills: ["CustDev", "Проверка гипотез", "Продуктовая аналитика"],
      impactCount: 1,
      reviews360Count: 0
    },
    {
      id: "expert@example.ru",
      fullName: "Экспертович Тест Экспертович",
      role: "expert",
      expertType: "Трекер и научный наставник",
      specialty: "Биотех, AI, вывод R&D на рынок",
      verified: true,
      openToRequests: true,
      avatarUrl: "",
      skills: ["TRL/CRL", "Юнит-экономика", "R&D коммерциализация"],
      impactCount: 7,
      reviews360Count: 5
    },
    {
      id: "expert2@example.ru",
      fullName: "Методологовна Анна Сергеевна",
      role: "expert",
      expertType: "Отраслевой эксперт (MedTech)",
      specialty: "Клинические испытания и дизайн исследований",
      verified: true,
      openToRequests: true,
      avatarUrl: "",
      skills: ["Дизайн эксперимента", "Биостатистика"],
      impactCount: 4,
      reviews360Count: 3
    },
    {
      id: "demo@example.ru",
      fullName: "Участниковна Демо Ивановна",
      role: "team",
      specialty: "UX/UI-дизайнер и аналитик",
      careerStatus: "В команде проекта",
      verified: true,
      avatarUrl: "",
      skills: ["UX-исследования", "Прототипирование"],
      impactCount: 2,
      reviews360Count: 1
    }
  ],
  projects: [
    {
      id: "PRJ-01",
      title: "Тестовый проект №1: Нейроассистент для анализа научных статей",
      pitch: "Сервис автоматического извлечения гипотез, выборок и ограничений из PDF-публикаций для исследователей и магистрантов.",
      domain: "AI / EdTech",
      stage: "Прототип (MVP)",
      updatedAt: "Сегодня",
      needHelp: "Нужны 5 аспирантов на полевой тест интерфейса",
      projectUrl: "https://github.io",
      storyMapUrl: "https://knightlab.com",
      axes: { knowledge: 85, product: 70, market: 45 },
      verified360Count: 3,
      team: [
        { userId: "test@example.ru", projectRole: "Лидер и продакт", verified: true },
        { userId: "demo@example.ru", projectRole: "UX-дизайнер", verified: true }
      ],
      mentors: ["expert@example.ru"]
    },
    {
      id: "PRJ-02",
      title: "Тестовый проект №2: Портативный биосенсор качества воды",
      pitch: "Экспресс-анализ микропримесей за 3 минуты с передачей данных на карту экологического мониторинга.",
      domain: "Биотех / Экология",
      stage: "Полевые тесты",
      updatedAt: "2 дня назад",
      needHelp: "Ищем индустриального партнера для пилота",
      projectUrl: "",
      storyMapUrl: "",
      axes: { knowledge: 90, product: 60, market: 30 },
      verified360Count: 2,
      team: [{ userId: "demo@example.ru", projectRole: "Исследователь", verified: true }],
      mentors: ["expert@example.ru", "expert2@example.ru"]
    },
    {
      id: "PRJ-03",
      title: "Тестовый проект №3: Трекер реабилитации после спортивных травм",
      pitch: "Мобильный дневник упражнений с компьютерным зрением для контроля амплитуды движений дома.",
      domain: "MedTech",
      stage: "Проверка гипотез",
      updatedAt: "4 дня назад",
      needHelp: "Нужен совет врача-реабилитолога (оценка 360°)",
      projectUrl: "",
      storyMapUrl: "",
      axes: { knowledge: 65, product: 40, market: 25 },
      verified360Count: 1,
      team: [{ userId: "test@example.ru", projectRole: "Аналитик гипотез", verified: true }],
      mentors: ["expert2@example.ru"]
    }
  ],
  publications: [
    {
      id: "POST-01",
      projectId: "PRJ-01",
      authorId: "test@example.ru",
      rubric: "Честные грабли",
      title: "Почему наша первая гипотеза о платной подписке для студентов провалилась после 18 интервью",
      lead: "Мы были уверены, что магистранты готовы платить за экономию времени при обзоре литературы. Полевой тест показал обратное — делимся цифрами и разворотом модели.",
      bodyHtml: "<p><b>1. В чем была гипотеза:</b> Мы предполагали, что студенты старших курсов и аспиранты готовы платить 490 руб./мес. за автоматическую выжимку из научных статей.</p><p><b>2. Что пошло не так:</b> Провели 18 глубинных интервью. Выяснилось, что у студентов нет бюджета на софт, а главная боль — не чтение, а правильное оформление ссылок и поиск противоречий в методах.</p><p><b>3. Вывод и следующий шаг:</b> Пересобираем ценностное предложение под B2B-сегмент (научные лаборатории и проектные офисы вузов).</p>",
      tags: ["CustDev", "Честные грабли", "Полевой тест"],
      axesTagged: ["Знания", "Рынок"],
      projectUrl: "https://github.io",
      storyMapUrl: "",
      date: "27.12.2026",
      status: "Опубликовано"
    },
    {
      id: "POST-02",
      projectId: "PRJ-02",
      authorId: "demo@example.ru",
      rubric: "Полевой тест",
      title: "Замеры на трех городских водоемах: где сенсор дал погрешность и как мы калибровали шкалу",
      lead: "Отчет о первом выезде с лабораторным прототипом: сравнили показания нашего датчика с эталонным химическим анализом.",
      bodyHtml: "<p>Провели серию из 12 замеров при температуре воды +4°C. На двух точках схождение с эталоном составило 94%, на третьей возникла погрешность из-за мутности.</p><p>Добавили в корпус оптический фильтр и обновили алгоритм калибровки.</p>",
      tags: ["Полевой тест", "Прототип"],
      axesTagged: ["Знания", "Продукт"],
      projectUrl: "",
      storyMapUrl: "",
      date: "25.12.2026",
      status: "Опубликовано"
    },
    {
      id: "POST-03",
      projectId: "PRJ-01",
      authorId: "test@example.ru",
      rubric: "Релиз",
      title: "Собрали кликабельный прототип и карту маршрута пользователя в StoryMapJS",
      lead: "Показываем, как выглядит путь исследователя от загрузки списка литературы до получения сводной матрицы гипотез.",
      bodyHtml: "<p>Выложили первую версию интерфейса для закрытого тестирования. Будем рады обратной связи от наставников и исследователей в комментариях ниже.</p>",
      tags: ["Продуктовая аналитика", "Релиз"],
      axesTagged: ["Продукт"],
      projectUrl: "https://github.io",
      storyMapUrl: "",
      date: "22.12.2026",
      status: "Опубликовано"
    }
  ],
  comments: [
    {
      id: "COM-01",
      postId: "POST-01",
      projectId: "PRJ-01",
      authorId: "expert@example.ru",
      text: "Отличный разбор! Рекомендую в следующем спринте проверить гипотезу продажи лицензий сразу на кафедру или научную группу — там бюджет на софт заложен в гранты.",
      date: "27.12.2026",
      helpful: true
    },
    {
      id: "COM-02",
      postId: "POST-01",
      projectId: "PRJ-01",
      authorId: "demo@example.ru",
      text: "По итогам этих 18 интервью уже перерисовала экран сравнения методологий в прототипе.",
      date: "27.12.2026",
      helpful: false
    }
  ]
};
