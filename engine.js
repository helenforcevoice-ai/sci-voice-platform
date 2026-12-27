/* ============================================================================
   СЛОЙ БИЗНЕС-ЛОГИКИ И ГЕЙМИФИКАЦИИ (engine.js)
   © 2026 Елена Безгласная | Лицензия CC BY-NC-ND 4.0
============================================================================ */
const Engine = {
  // Формирование заглушки вида "ЕленаАБ" или "ТестТТ" из "Фамилия Имя Отчество"
  formatAvatarStub(fullName) {
    if (!fullName) return "Гость";
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 3) {
      const surname = parts[0];
      const name = parts[1];
      const patronymic = parts[2];
      return `${name}${patronymic[0].toUpperCase()}${surname[0].toUpperCase()}`;
    }
    if (parts.length === 2) {
      return `${parts[0]}${parts[1][0].toUpperCase()}`;
    }
    return parts[0];
  },

  // Расчет времени чтения статьи (слов / 180)
  calcReadingTime(html) {
    const text = (html || "").replace(/<[^>]*>/g, " ");
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  },

  // Автоматический сбор тегов проектов для профиля/сертификата эксперта
  getExpertProjectTags(expertId, projects) {
    const curated = projects.filter(p => (p.mentors || []).includes(expertId));
    const tagMap = {};
    curated.forEach(p => {
      tagMap[p.domain] = (tagMap[p.domain] || 0) + 1;
    });
    return Object.entries(tagMap).map(([tag, count]) => `${tag} (${count})`);
  },

  // Расчет прогресса по 11 ключевым ачивкам платформы
  computeAchievements(userId, state) {
    const user = state.users.find(u => u.id === userId) || { id: userId, fullName: "Наблюдатель", role: "observer" };
    const userPosts = state.publications.filter(p => p.authorId === userId && p.status === "Опубликовано");
    const userComments = state.comments.filter(c => c.authorId === userId && (c.text || "").trim().length >= 15);
    const helpfulComments = userComments.filter(c => c.helpful).length;

    const hasRake = userPosts.some(p => p.rubric === "Честные грабли");
    const hasField = userPosts.some(p => p.rubric === "Полевой тест");
    const hasRelease = userPosts.some(p => p.rubric === "Релиз");

    const axesSet = new Set();
    userPosts.forEach(p => (p.axesTagged || []).forEach(a => axesSet.add(a)));

    const isVerifiedMember = state.projects.some(pr => (pr.team || []).some(m => m.userId === userId && m.verified));

    const rules = [
      { id: "FIRST_VOICE", title: "Первый голос", axis: "Публичность", desc: "Опубликована 1-я статья о ходе проекта", cur: userPosts.length, target: 1 },
      { id: "RHYTHM_3", title: "В ритме науки", axis: "Публичность", desc: "Опубликовано 3 и более материалов в ленте", cur: userPosts.length, target: 3 },
      { id: "CHRONICLER", title: "Летописец 3 осей", axis: "Публичность", desc: "Освещены все 3 оси: Знания, Продукт, Рынок", cur: axesSet.size, target: 3 },
      { id: "HONEST_RAKE", title: "Честные грабли", axis: "Научный метод", desc: "Опубликован открытый разбор ошибки или провала", cur: hasRake ? 1 : 0, target: 1 },
      { id: "FIELD_PLAYER", title: "Полевой игрок", axis: "Научный метод", desc: "Проведен и описан полевой тест / интервью", cur: hasField ? 1 : 0, target: 1 },
      { id: "RELEASER", title: "Релизер", axis: "Научный метод", desc: "Опубликован релиз прототипа или карта пути", cur: hasRelease ? 1 : 0, target: 1 },
      { id: "FRESH_EYE", title: "Свежий взгляд", axis: "Диалог", desc: "Оставлено 5 содержательных комментариев (от 15 симв.)", cur: userComments.length, target: 5 },
      { id: "NAVIGATOR", title: "Навигатор", axis: "Диалог", desc: "Совет отмечен автором «Помогло на практике»", cur: helpfulComments, target: 1 },
      { id: "IMPACT_DRIVER", title: "Драйвер пользы", axis: "Экспертиза 360°", desc: "Накоплено 5+ внедренных советов (Индекс пользы)", cur: (user.impactCount || 0) + helpfulComments, target: 5 },
      { id: "AUDITOR_360", title: "Объективный аудитор", axis: "Экспертиза 360°", desc: "Проведена оценка 3+ проектов в контуре 360°", cur: user.reviews360Count || 0, target: 3 },
      { id: "VERIFIED_TEAM", title: "Подтвержденный вклад", axis: "Репутация", desc: "Роль в проекте верифицирована командой", cur: isVerifiedMember ? 1 : 0, target: 1 }
    ];

    return rules.map(r => ({
      ...r,
      unlocked: r.cur >= r.target,
      displayCur: Math.min(r.cur, r.target)
    }));
  }
};
