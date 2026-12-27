/* ============================================================================
   СЛОЙ БИЗНЕС-ЛОГИКИ И РЕЙТИНГОВ (ES6 Module: engine.js)
   © 2026 Елена Безгласная | Лицензия CC BY-NC-ND 4.0
============================================================================ */
export const Engine = {
  // Формирование заглушки вида "ЕленаАБ" или "ТестТТ" из "Фамилия Имя Отчество"
  formatAvatarStub(fullName) {
    if (!fullName) return "Гость";
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 3) {
      return `${parts[1]}${parts[2][0].toUpperCase()}${parts[0][0].toUpperCase()}`;
    }
    if (parts.length === 2) {
      return `${parts[0]}${parts[1][0].toUpperCase()}`;
    }
    return parts[0];
  },

  // Отрисовка бейджа пользователя: фото (если загружено) + заглушка ИмяОФ
  renderUserChip(user) {
    if (!user) return `<span class="pill pill-outline">Наблюдатель</span>`;
    const stub = this.formatAvatarStub(user.fullName);
    const tick = user.verified ? " ✓" : "";
    const photo = user.avatarUrl
      ? `<img src="${user.avatarUrl}" class="avatar-photo" alt="${stub}" onerror="this.style.display='none'">`
      : "";
    return `<span style="display:inline-flex;align-items:center;gap:6px" title="${user.fullName}">${photo}<span class="avatar-stub">${stub}${tick}</span></span>`;
  },

  // Расчет времени чтения статьи
  calcReadingTime(html) {
    const text = (html || "").replace(/<[^>]*>/g, " ");
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 180));
  },

  // Сортировка экспертов по Индексу реальной пользы (выделение топа)
  getRankedExperts(users) {
    return users
      .filter(u => u.role === "expert")
      .sort((a, b) => (b.impactCount || 0) - (a.impactCount || 0));
  },

  // Автоматический сбор тегов проектов для профиля эксперта
  getExpertProjectTags(expertId, projects) {
    const curated = projects.filter(p => (p.mentors || []).includes(expertId));
    const tagMap = {};
    curated.forEach(p => { tagMap[p.domain] = (tagMap[p.domain] || 0) + 1; });
    return Object.entries(tagMap).map(([tag, count]) => `${tag} (${count})`);
  },

  // Расчет 11 знаков отличия (ачивок)
  computeAchievements(userId, state) {
    const user = state.users.find(u => u.id === userId) || { id: userId, fullName: "Наблюдатель", role: "observer" };
    const userPosts = state.publications.filter(p => p.authorId === userId && p.status === "Опубликовано");
    const userComments = state.comments.filter(c => c.authorId === userId && (c.text || "").trim().length >= 15);
    const helpfulComments = userComments.filter(c => c.helpful).length;

    const axesSet = new Set();
    userPosts.forEach(p => (p.axesTagged || []).forEach(a => axesSet.add(a)));
    const isVerifiedMember = state.projects.some(pr => (pr.team || []).some(m => m.userId === userId && m.verified));

    const rules = [
      { id: "FIRST_VOICE", title: "Первый голос", axis: "Публичность", desc: "Опубликована 1-я статья о ходе проекта", cur: userPosts.length, target: 1 },
      { id: "RHYTHM_3", title: "В ритме науки", axis: "Публичность", desc: "Опубликовано 3 и более материалов в ленте", cur: userPosts.length, target: 3 },
      { id: "CHRONICLER", title: "Летописец 3 осей", axis: "Публичность", desc: "Освещены все 3 оси: Знания, Продукт, Рынок", cur: axesSet.size, target: 3 },
      { id: "HONEST_RAKE", title: "Честные грабли", axis: "Научный метод", desc: "Опубликован открытый разбор ошибки", cur: userPosts.some(p => p.rubric === "Честные грабли") ? 1 : 0, target: 1 },
      { id: "FIELD_PLAYER", title: "Полевой игрок", axis: "Научный метод", desc: "Описан полевой тест или интервью", cur: userPosts.some(p => p.rubric === "Полевой тест") ? 1 : 0, target: 1 },
      { id: "RELEASER", title: "Релизер", axis: "Научный метод", desc: "Опубликован релиз прототипа или карта пути", cur: userPosts.some(p => p.rubric === "Релиз") ? 1 : 0, target: 1 },
      { id: "FRESH_EYE", title: "Свежий взгляд", axis: "Диалог", desc: "Оставлено 5 комментариев (от 15 симв.)", cur: userComments.length, target: 5 },
      { id: "NAVIGATOR", title: "Навигатор", axis: "Диалог", desc: "Совет отмечен «Помогло на практике»", cur: helpfulComments, target: 1 },
      { id: "IMPACT_DRIVER", title: "Драйвер пользы", axis: "Экспертиза 360°", desc: "Накоплено 5+ внедренных советов", cur: (user.impactCount || 0) + helpfulComments, target: 5 },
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
