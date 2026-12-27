/* ============================================================================
   СЛОЙ ИНТЕРФЕЙСА И УПРАВЛЕНИЯ ЭКРАНАМИ (app.js)
   © 2026 Елена Безгласная | Лицензия CC BY-NC-ND 4.0
============================================================================ */
const app = {
  state: null,
  currentTab: "home",
  homeView: "posts",
  currentRole: "team",
  observerProfile: { name: "Гость Наблюдатель", email: "" },
  bookmarks: [],
  editorInstance: null,

  init() {
    const saved = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.state = parsed.data || structuredClone(DEFAULT_DATA);
        this.bookmarks = parsed.bookmarks || [];
        if (parsed.observerProfile) this.observerProfile = parsed.observerProfile;
      } catch (e) {
        this.state = structuredClone(DEFAULT_DATA);
      }
    } else {
      this.state = structuredClone(DEFAULT_DATA);
    }
    this.render();
  },

  saveState() {
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify({
      data: this.state,
      bookmarks: this.bookmarks,
      observerProfile: this.observerProfile
    }));
  },

  toast(msg) {
    const box = document.getElementById("toastBox");
    box.textContent = msg;
    box.style.display = "block";
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => { box.style.display = "none"; }, 3200);
  },

  getActiveUser() {
    if (this.currentRole === "team") return this.state.users.find(u => u.id === "test@example.ru");
    if (this.currentRole === "expert") return this.state.users.find(u => u.id === "expert@example.ru");
    if (this.currentRole === "observer") {
      return {
        id: this.observerProfile.email || "observer@local",
        fullName: this.observerProfile.name || "Наблюдатель",
        role: "observer",
        verified: false
      };
    }
    return null;
  },

  switchRole(role) {
    this.currentRole = role;
    if (role === "observer" && !this.observerProfile.email) {
      this.openObserverLogin();
    }
    this.render();
  },

  navigate(tab) {
    this.currentTab = tab;
    document.querySelectorAll(".nav-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.tab === tab);
    });
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  toggleBookmark(postId) {
    if (this.bookmarks.includes(postId)) {
      this.bookmarks = this.bookmarks.filter(id => id !== postId);
      this.toast("Удалено из закладок");
    } else {
      this.bookmarks.push(postId);
      this.toast("Сохранено в закладки");
    }
    this.saveState();
    this.render();
  },

  renderUserBadge(userId) {
    const u = this.state.users.find(x => x.id === userId);
    if (!u) {
      return `<span class="avatar-stub" style="background:var(--c-surface);color:var(--c-text-muted)">Наблюдатель</span>`;
    }
    const stub = Engine.formatAvatarStub(u.fullName);
    const cls = u.role === "expert" ? "avatar-stub expert" : "avatar-stub";
    const tick = u.verified ? " ✓" : "";
    return `<span class="${cls}" title="${u.fullName}">${stub}${tick}</span>`;
  },

  render() {
    const root = document.getElementById("appRoot");
    if (this.currentTab === "home") root.innerHTML = this.viewHome();
    else if (this.currentTab === "experts") root.innerHTML = this.viewExperts();
    else if (this.currentTab === "profile") root.innerHTML = this.viewProfile();
    else if (this.currentTab === "editor") {
      root.innerHTML = this.viewEditor();
      this.initEditorJS();
    }
  },
  viewHome() {
    const query = (document.getElementById("searchInput")?.value || "").toLowerCase();
    const rubricFilter = document.getElementById("rubricFilter")?.value || "all";

    const filteredPosts = this.state.publications.filter(p => {
      if (this.homeView === "bookmarks" && !this.bookmarks.includes(p.id)) return false;
      if (rubricFilter !== "all" && p.rubric !== rubricFilter) return false;
      if (query && !(`${p.title} ${p.lead} ${p.tags.join(" ")}`).toLowerCase().includes(query)) return false;
      return true;
    });

    const filteredProjects = this.state.projects.filter(pr => {
      if (query && !(`${pr.title} ${pr.pitch} ${pr.domain}`).toLowerCase().includes(query)) return false;
      return true;
    });

    const experts = this.state.users.filter(u => u.role === "expert");

    return `
      <div class="main-layout">
        <div>
          <div class="toolbar">
            <div class="seg">
              <button class="${this.homeView === 'posts' ? 'active' : ''}" onclick="app.homeView='posts';app.render()">Публикации проектов (${this.state.publications.length})</button>
              <button class="${this.homeView === 'projects' ? 'active' : ''}" onclick="app.homeView='projects';app.render()">Каталог проектов (${this.state.projects.length})</button>
              <button class="${this.homeView === 'bookmarks' ? 'active' : ''}" onclick="app.homeView='bookmarks';app.render()">Закладки (${this.bookmarks.length})</button>
            </div>
            <button class="btn btn-primary btn-sm" onclick="app.navigate('editor')">+ Написать статью</button>
          </div>
          <div class="filters">
            <input id="searchInput" class="input" type="search" placeholder="Поиск по проектам, гипотезам, тегам..." value="${query}" oninput="app.render()">
            ${this.homeView !== 'projects' ? `
              <select id="rubricFilter" class="select" onchange="app.render()">
                <option value="all" ${rubricFilter==='all'?'selected':''}>Все рубрики</option>
                <option value="Честные грабли" ${rubricFilter==='Честные грабли'?'selected':''}>Честные грабли</option>
                <option value="Полевой тест" ${rubricFilter==='Полевой тест'?'selected':''}>Полевой тест</option>
                <option value="Релиз" ${rubricFilter==='Релиз'?'selected':''}>Релиз</option>
              </select>` : ''}
          </div>
          ${this.homeView === 'projects'
            ? filteredProjects.map(pr => this.renderProjectCard(pr)).join("")
            : (filteredPosts.length ? filteredPosts.map(p => this.renderPostCard(p)).join("") : `<div class="card"><p style="margin:0;color:var(--c-text-muted)">По выбранным фильтрам публикаций пока нет.</p></div>`)}
        </div>
        <aside>
          <div class="card sidebar-widget">
            <h3>Топ проектов по пульсу <span class="tag tag-gold">24/7</span></h3>
            ${this.state.projects.map(pr => `
              <div class="top-item">
                <div>
                  <span class="top-title" onclick="app.openProjectModal('${pr.id}')">${pr.title}</span>
                  <span class="top-sub">${pr.domain} • Оценок 360°: <b>${pr.verified360Count}</b></span>
                </div>
                <span class="tag">${pr.updatedAt}</span>
              </div>`).join("")}
          </div>
          <div class="card sidebar-widget">
            <h3>Топ сопровождающих <span class="tag">360°</span></h3>
            ${experts.map(ex => `
              <div class="top-item">
                <div>
                  <div style="margin-bottom:4px">${this.renderUserBadge(ex.id)}</div>
                  <span class="top-sub">${ex.specialty}</span><br>
                  <span class="top-sub" style="color:var(--c-sage)"><b>Индекс пользы: ${ex.impactCount}</b> советов внедрено</span>
                </div>
                <button class="btn btn-sm" onclick="app.navigate('experts')">Профиль</button>
              </div>`).join("")}
          </div>
          <div class="card sidebar-widget">
            <h3>Ищут помощь сейчас</h3>
            ${this.state.projects.filter(p => p.needHelp).map(pr => `
              <div class="top-item">
                <div>
                  <span class="tag tag-help" style="margin-bottom:4px">Запрос команды</span>
                  <span class="top-title" onclick="app.openProjectModal('${pr.id}')">${pr.needHelp}</span>
                  <span class="top-sub">${pr.title}</span>
                </div>
              </div>`).join("")}
          </div>
        </aside>
      </div>`;
  },

  renderPostCard(p) {
    const project = this.state.projects.find(pr => pr.id === p.projectId);
    const commentsCount = this.state.comments.filter(c => c.postId === p.id).length;
    const readMin = Engine.calcReadingTime(p.bodyHtml);
    const isBookmarked = this.bookmarks.includes(p.id);
    const rubricClass = p.rubric === "Честные грабли" ? "tag tag-rake" : "tag tag-gold";
    return `
      <article class="card post-card">
        <div class="post-meta">
          <div class="post-author">${this.renderUserBadge(p.authorId)} <span>•</span> <a href="javascript:void(0)" onclick="app.openProjectModal('${p.projectId}')"><b>${project ? project.title : p.projectId}</b></a></div>
          <div><span class="${rubricClass}">${p.rubric}</span> <span style="margin-left:6px">${p.date} • ~${readMin} мин. чтения</span></div>
        </div>
        <h2 class="post-title" onclick="app.openPostModal('${p.id}')">${p.title}</h2>
        <p class="post-lead">${p.lead}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
          ${p.tags.map(t => `<span class="tag">#${t}</span>`).join("")}
          ${(p.axesTagged || []).map(a => `<span class="tag tag-help">Ось: ${a}</span>`).join("")}
        </div>
        <div class="post-footer">
          <div style="display:flex;gap:8px">
            <button class="btn btn-primary btn-sm" onclick="app.openPostModal('${p.id}')">Читать и обсудить (${commentsCount})</button>
            <button class="btn btn-sm" onclick="app.toggleBookmark('${p.id}')">${isBookmarked ? '★ В закладках' : '☆ В закладки'}</button>
          </div>
          <button class="btn btn-sm" onclick="app.toast('Прямая ссылка на публикацию скопирована!')">Поделиться</button>
        </div>
      </article>`;
  },

  renderProjectCard(pr) {
    return `
      <article class="card">
        <div class="post-meta">
          <div><span class="tag tag-gold">${pr.domain}</span> <span class="tag">${pr.stage}</span></div>
          <span>Обновлено: <b>${pr.updatedAt}</b> • Оценок 360°: <b>${pr.verified360Count}</b></span>
        </div>
        <h2 class="post-title" onclick="app.openProjectModal('${pr.id}')">${pr.title}</h2>
        <p class="post-lead">${pr.pitch}</p>
        <div class="axes-bars">
          <div class="axis-col"><label>Знания и гипотезы (${pr.axes.knowledge}%)</label><div class="bar-track"><div class="bar-fill" style="width:${pr.axes.knowledge}%"></div></div></div>
          <div class="axis-col"><label>Продукт и MVP (${pr.axes.product}%)</label><div class="bar-track"><div class="bar-fill sage" style="width:${pr.axes.product}%"></div></div></div>
          <div class="axis-col"><label>Рынок и тесты (${pr.axes.market}%)</label><div class="bar-track"><div class="bar-fill terra" style="width:${pr.axes.market}%"></div></div></div>
        </div>
        <div class="post-footer">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span style="font-size:.82rem;color:var(--c-text-muted)">Команда:</span> ${pr.team.map(m => this.renderUserBadge(m.userId)).join("")}</div>
          <button class="btn btn-primary btn-sm" onclick="app.openProjectModal('${pr.id}')">Открыть паспорт и хронику</button>
        </div>
      </article>`;
  },
  viewExperts() {
    const experts = this.state.users.filter(u => u.role === "expert");
    return `
      <div style="padding-bottom:48px">
        <div class="toolbar">
          <div><h2 style="margin:0">Витрина сопровождающих (Эксперты и наставники)</h2><p style="margin:4px 0 0;color:var(--c-text-muted)">Верифицированные менторы и трекеры с привязкой к проектам и Индексом реальной пользы.</p></div>
          <a class="btn btn-primary" href="${CONFIG.PREFILLED_FORMS.NEW_PROJECT}" target="_blank" rel="noopener">Подать заявку в пул экспертов</a>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px">
          ${experts.map(ex => {
            const projectTags = Engine.getExpertProjectTags(ex.id, this.state.projects);
            const curatedProjects = this.state.projects.filter(p => (p.mentors || []).includes(ex.id));
            return `
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">${this.renderUserBadge(ex.id)} <span class="tag tag-help">${ex.openToRequests ? 'Открыт к запросам' : 'Занят'}</span></div>
                <div style="font-weight:700;font-size:1.1rem;margin-bottom:4px">${ex.expertType}</div>
                <p style="margin:0 0 10px;color:var(--c-text-muted);font-size:.92rem">${ex.specialty}</p>
                <div style="background:var(--c-bg-field);padding:10px;border-radius:var(--radius-md);border:1px solid var(--c-border);margin-bottom:12px;font-size:.88rem">
                  <div><b>Индекс реальной пользы:</b> ${ex.impactCount} советов внедрено</div>
                  <div><b>Оценок 360° проведено:</b> ${ex.reviews360Count}</div>
                  <div style="margin-top:6px"><b>Теги проектов (для резюме):</b> ${projectTags.length ? projectTags.join(", ") : "Пока нет"}</div>
                </div>
                <div style="font-size:.85rem;margin-bottom:12px"><b>Курируемые проекты:</b> ${curatedProjects.map(p => `<div style="margin-top:4px">• <a href="javascript:void(0)" onclick="app.openProjectModal('${p.id}')">${p.title}</a></div>`).join("")}</div>
                <button class="btn btn-primary btn-sm" onclick="app.toast('Запрос на разбор сформирован для ${Engine.formatAvatarStub(ex.fullName)}')">Запросить оценку 360°</button>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  },

  viewEditor() {
    const user = this.getActiveUser();
    if (!user || user.role === "guest") {
      return `<div class="card" style="max-width:680px;margin:0 auto 48px"><h2>Доступ к редакции</h2><p>Выберите роль <b>«Тест Тестович»</b> в правом верхнем углу шапки.</p></div>`;
    }
    return `
      <div style="max-width:820px;margin:0 auto 48px">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
            <h2 style="margin:0">Автоматизированная редакция публикации</h2>
            <button class="btn btn-sm" onclick="app.insertRakeTemplate()">Вставить шаблон «Честные грабли»</button>
          </div>
          <div style="display:grid;gap:10px;margin-bottom:12px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div><label style="font-size:.82rem;font-weight:700">Проект</label><select id="edProject" class="select" style="width:100%">${this.state.projects.map(p => `<option value="${p.id}">${p.title}</option>`).join("")}</select></div>
              <div><label style="font-size:.82rem;font-weight:700">Рубрика</label><select id="edRubric" class="select" style="width:100%"><option value="Честные грабли">Честные грабли (разбор ошибки)</option><option value="Полевой тест">Полевой тест / Интервью</option><option value="Релиз">Релиз / Обновление</option></select></div>
            </div>
            <input id="edTitle" class="input" placeholder="Заголовок публикации">
            <input id="edLead" class="input" placeholder="Короткий лид (1–2 предложения для карточки)">
            <input id="edTags" class="input" placeholder="Теги через запятую (например: CustDev, MVP)">
          </div>
          <div id="editorjs" class="editor-wrap"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:14px">
            <button class="btn btn-primary" onclick="app.publishFromEditor()">Опубликовать в ленту и пересчитать ачивки</button>
            <a class="btn btn-sm" href="${CONFIG.PREFILLED_FORMS.NEW_POST}" target="_blank" rel="noopener">Форма «Карантина»</a>
          </div>
        </div>
      </div>`;
  },

  initEditorJS() {
    if (typeof EditorJS === "undefined") return;
    this.editorInstance = new EditorJS({
      holder: "editorjs",
      placeholder: "Начните писать историю проекта или нажмите «Вставить шаблон Честные грабли»...",
      tools: { header: { class: Header, inlineToolbar: true }, list: { class: List, inlineToolbar: true }, quote: { class: Quote, inlineToolbar: true } }
    });
  },

  async insertRakeTemplate() {
    document.getElementById("edRubric").value = "Честные грабли";
    if (!document.getElementById("edTitle").value) document.getElementById("edTitle").value = "Разбор ошибки: почему гипотеза не подтвердилась на тесте";
    if (this.editorInstance) {
      await this.editorInstance.render({
        blocks: [
          { type: "header", data: { text: "1. В чем заключалась исходная гипотеза?", level: 3 } },
          { type: "paragraph", data: { text: "Опишите, во что верила команда до проверки." } },
          { type: "header", data: { text: "2. Как проверяли и что пошло не так?", level: 3 } },
          { type: "paragraph", data: { text: "Укажите количество интервью или замеров и конкретные факты." } },
          { type: "header", data: { text: "3. Какой вывод сделали и что меняем?", level: 3 } },
          { type: "paragraph", data: { text: "Опишите следующий шаг проекта." } }
        ]
      });
      this.toast("Шаблон «Честные грабли» загружен");
    }
  },

  async publishFromEditor() {
    const user = this.getActiveUser();
    const projectId = document.getElementById("edProject").value;
    const rubric = document.getElementById("edRubric").value;
    const title = document.getElementById("edTitle").value.trim();
    const lead = document.getElementById("edLead").value.trim() || "Отчет команды о проверке гипотез и развитии проекта.";
    const tagsRaw = document.getElementById("edTags").value.trim();
    const tags = tagsRaw ? tagsRaw.split(",").map(s => s.trim()).filter(Boolean) : [rubric];
    if (!title) { this.toast("Введите заголовок!"); return; }

    let bodyHtml = "<p>Текст сформирован в редакторе.</p>";
    if (this.editorInstance) {
      const saved = await this.editorInstance.save();
      bodyHtml = saved.blocks.map(b => {
        if (b.type === "header") return `<h3>${DOMPurify.sanitize(b.data.text)}</h3>`;
        if (b.type === "quote") return `<blockquote>${DOMPurify.sanitize(b.data.text)}</blockquote>`;
        if (b.type === "list") return `<ul>${b.data.items.map(i => `<li>${DOMPurify.sanitize(i)}</li>`).join("")}</ul>`;
        return `<p>${DOMPurify.sanitize(b.data.text)}</p>`;
      }).join("");
    }

    const before = Engine.computeAchievements(user.id, this.state).filter(a => a.unlocked).length;
    this.state.publications.unshift({ id: "POST-" + (this.state.publications.length + 1), projectId, authorId: user.id, rubric, title, lead, bodyHtml, tags, axesTagged: rubric === "Релиз" ? ["Продукт"] : ["Знания", "Рынок"], date: "Сегодня", status: "Опубликовано" });
    const pr = this.state.projects.find(p => p.id === projectId);
    if (pr) pr.updatedAt = "Только что";
    const after = Engine.computeAchievements(user.id, this.state).filter(a => a.unlocked).length;
    this.saveState();
    this.toast(after > before ? "🏆 Публикация вышла + открыта новая ачивка!" : "Публикация добавлена в ленту!");
    this.navigate("home");
  },

  viewProfile() {
    const user = this.getActiveUser();
    if (!user) return `<div class="card" style="max-width:680px;margin:0 auto 48px"><h2>Режим Гостя</h2><p>Выберите роль в правом верхнем углу шапки, чтобы открыть кабинет и ачивки.</p></div>`;
    const achievements = Engine.computeAchievements(user.id, this.state);
    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const projectTags = user.role === "expert" ? Engine.getExpertProjectTags(user.id, this.state.projects) : [];

    return `
      <div style="padding-bottom:48px">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px">
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">${this.renderUserBadge(user.id)} <span class="tag tag-gold">${user.role === 'expert' ? 'Сопровождающий / Эксперт' : (user.role === 'observer' ? 'Наблюдатель' : 'Участник команды')}</span></div>
              <h2 style="margin:0 0 4px">${user.fullName}</h2>
              <p style="margin:0;color:var(--c-text-muted)">${user.specialty || 'Участник дискуссий'} ${user.careerStatus ? '• ' + user.careerStatus : ''}</p>
              ${projectTags.length ? `<p style="margin:6px 0 0;font-size:.88rem"><b>Теги проектов:</b> ${projectTags.join(", ")}</p>` : ''}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-primary btn-sm" onclick="app.toast('Ссылка на профиль скопирована!')">Скопировать ссылку</button>
              <button class="btn btn-sm" onclick="app.exportDemoJson()">Экспорт JSON</button>
              <button class="btn btn-sm" onclick="app.resetDemo()">Сбросить заглушки</button>
            </div>
          </div>
          <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--c-border)">
            <h3 style="margin:0 0 6px;font-size:1rem">Карта-навигатор пути (Подсказка следующего шага)</h3>
            <div class="bpm-track">
              <div class="bpm-step done">1. Профиль и роль подтверждены ✓</div>
              <div class="bpm-step done">2. Паспорт проекта на витрине ✓</div>
              <div class="bpm-step current">3. Текущий шаг: Публикуйте разборы гипотез</div>
              <div class="bpm-step">4. Взаимная оценка 360° с экспертом</div>
              <div class="bpm-step">5. Накопление ачивок для резюме</div>
            </div>
          </div>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <h3 style="margin:0">Витрина знаков отличия (Открыто: ${unlockedCount} из ${achievements.length})</h3>
            <span style="font-size:.85rem;color:var(--c-text-muted)">Начисляются за публикации, комментарии и пользу</span>
          </div>
          <div class="badges-grid">
            ${achievements.map(a => `
              <div class="badge-box ${a.unlocked ? 'unlocked' : ''}">
                <div class="badge-head">${a.unlocked ? '🏆' : '🔒'} ${a.title}</div>
                <div class="badge-desc">${a.desc}</div>
                <div class="badge-prog">${a.unlocked ? 'Получено ✓' : `Прогресс: ${a.displayCur} / ${a.target}`} • ${a.axis}</div>
              </div>`).join("")}
          </div>
        </div>
      </div>`;
  },

  openPostModal(postId) {
    const p = this.state.publications.find(x => x.id === postId);
    if (!p) return;
    const project = this.state.projects.find(pr => pr.id === p.projectId);
    const comments = this.state.comments.filter(c => c.postId === p.id);
    const user = this.getActiveUser();
    document.getElementById("modalContent").innerHTML = `
      <div class="modal-head">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">${this.renderUserBadge(p.authorId)} <span class="tag ${p.rubric==='Честные грабли'?'tag-rake':'tag-gold'}">${p.rubric}</span> <span style="font-size:.85rem;color:var(--c-text-muted)">${p.date}</span></div>
          <h2 style="margin:0;line-height:1.25">${p.title}</h2>
        </div>
        <button class="btn btn-sm" onclick="app.closeModal()">✕ Закрыть</button>
      </div>
      <div style="background:var(--c-bg-field);padding:10px 14px;border-radius:var(--radius-md);border:1px solid var(--c-border);margin-bottom:16px;font-size:.9rem">Проект: <a href="javascript:void(0)" onclick="app.openProjectModal('${p.projectId}')"><b>${project ? project.title : p.projectId}</b></a></div>
      <div style="font-size:1.05rem;line-height:1.65;margin-bottom:24px">${p.bodyHtml}</div>
      <div style="border-top:1px solid var(--c-border);padding-top:18px">
        <h3 style="margin:0 0 12px">Обсуждение (${comments.length})</h3>
        ${comments.map(c => `
          <div style="padding:12px;border-radius:var(--radius-md);background:${c.helpful ? 'var(--c-sage-bg)' : 'var(--c-bg-field)'};border:1px solid ${c.helpful ? 'var(--c-sage)' : 'var(--c-border)'};margin-bottom:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
              <div>${this.renderUserBadge(c.authorId)} <span style="font-size:.8rem;color:var(--c-text-muted);margin-left:6px">${c.date}</span></div>
              ${c.helpful ? `<span class="tag tag-help">✓ Помогло на практике</span>` : (user && user.role === 'team' ? `<button class="btn btn-sage btn-sm" onclick="app.markCommentHelpful('${c.id}', '${p.id}')">Отметить «Помогло на практике»</button>` : '')}
            </div>
            <p style="margin:0;font-size:.95rem">${c.text}</p>
          </div>`).join("")}
        ${user ? `
          <div style="margin-top:14px">
            <textarea id="newCommentText" class="input" style="width:100%;min-height:80px;margin-bottom:8px" placeholder="Напишите комментарий (от 15 символов — в зачет ачивки «Свежий взгляд»)..."></textarea>
            <button class="btn btn-primary btn-sm" onclick="app.addComment('${p.id}', '${p.projectId}')">Отправить комментарий</button>
          </div>` : `
          <div style="padding:14px;background:var(--c-bg-field);border:1px dashed var(--c-gold);border-radius:var(--radius-md);margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <span style="font-size:.9rem">Комментировать и зарабатывать ачивки могут только зарегистрированные участники и наблюдатели.</span>
            <button class="btn btn-primary btn-sm" onclick="app.openObserverLogin()">Быстрый вход наблюдателя</button>
          </div>`}
      </div>`;
    document.getElementById("modalBackdrop").classList.add("open");
  },

  addComment(postId, projectId) {
    const user = this.getActiveUser();
    const text = document.getElementById("newCommentText").value.trim();
    if (!text) return;
    const before = Engine.computeAchievements(user.id, this.state).filter(a => a.unlocked).length;
    this.state.comments.push({ id: "COM-" + (this.state.comments.length + 1), postId, projectId, authorId: user.id, text, date: "Только что", helpful: false });
    const after = Engine.computeAchievements(user.id, this.state).filter(a => a.unlocked).length;
    this.saveState();
    this.toast(after > before ? "🏆 Комментарий добавлен + открыта новая ачивка!" : "Комментарий добавлен!");
    this.openPostModal(postId);
    this.render();
  },

  markCommentHelpful(commentId, postId) {
    const c = this.state.comments.find(x => x.id === commentId);
    if (!c || c.helpful) return;
    c.helpful = true;
    const author = this.state.users.find(u => u.id === c.authorId);
    if (author) author.impactCount = (author.impactCount || 0) + 1;
    this.saveState();
    this.toast("Отмечено как «Помогло на практике»! Индекс пользы обновлен.");
    this.openPostModal(postId);
    this.render();
  },

  openProjectModal(projectId) {
    const pr = this.state.projects.find(x => x.id === projectId);
    if (!pr) return;
    const posts = this.state.publications.filter(p => p.projectId === pr.id);
    const user = this.getActiveUser();
    document.getElementById("modalContent").innerHTML = `
      <div class="modal-head">
        <div><div style="margin-bottom:6px"><span class="tag tag-gold">${pr.domain}</span> <span class="tag">${pr.stage}</span></div><h2 style="margin:0">${pr.title}</h2></div>
        <button class="btn btn-sm" onclick="app.closeModal()">✕ Закрыть</button>
      </div>
      <p>${pr.pitch}</p>
      <div class="axes-bars">
        <div class="axis-col"><label>Знания (${pr.axes.knowledge}%)</label><div class="bar-track"><div class="bar-fill" style="width:${pr.axes.knowledge}%"></div></div></div>
        <div class="axis-col"><label>Продукт (${pr.axes.product}%)</label><div class="bar-track"><div class="bar-fill sage" style="width:${pr.axes.product}%"></div></div></div>
        <div class="axis-col"><label>Рынок (${pr.axes.market}%)</label><div class="bar-track"><div class="bar-fill terra" style="width:${pr.axes.market}%"></div></div></div>
      </div>
      <div style="margin:14px 0;font-size:.92rem"><b>Верифицированный состав:</b> ${pr.team.map(m => `${this.renderUserBadge(m.userId)} (${m.projectRole})`).join(" • ")}</div>
      ${pr.needHelp ? `<div style="padding:10px 14px;background:var(--c-sage-bg);border:1px solid var(--c-sage);border-radius:var(--radius-md);margin-bottom:14px;font-size:.9rem"><b>Открытый запрос команды:</b> ${pr.needHelp}</div>` : ''}
      ${user && user.role === 'expert' ? `<button class="btn btn-primary btn-sm" style="margin-bottom:14px" onclick="app.validateProject360('${pr.id}')">Подтвердить проработку (Оценка 360°)</button>` : ''}
      <h3 style="margin:0 0 10px;border-top:1px solid var(--c-border);padding-top:14px">Хроника публикаций проекта (${posts.length})</h3>
      ${posts.map(p => `<div style="padding:10px;background:var(--c-bg-field);border:1px solid var(--c-border);border-radius:var(--radius-md);margin-bottom:8px"><div style="font-size:.8rem;color:var(--c-text-muted)">${p.date} • ${p.rubric}</div><a href="javascript:void(0)" onclick="app.openPostModal('${p.id}')"><b>${p.title}</b></a></div>`).join("")}`;
    document.getElementById("modalBackdrop").classList.add("open");
  },

  validateProject360(projectId) {
    const pr = this.state.projects.find(x => x.id === projectId);
    const user = this.getActiveUser();
    if (!pr || !user) return;
    pr.verified360Count = (pr.verified360Count || 0) + 1;
    user.reviews360Count = (user.reviews360Count || 0) + 1;
    if (!pr.mentors.includes(user.id)) pr.mentors.push(user.id);
    this.saveState();
    this.toast("Оценка 360° зафиксирована!");
    this.openProjectModal(projectId);
    this.render();
  },

  openObserverLogin() {
    document.getElementById("modalContent").innerHTML = `
      <div class="modal-head"><h2 style="margin:0">Быстрый вход наблюдателя</h2><button class="btn btn-sm" onclick="app.closeModal()">✕</button></div>
      <p style="font-size:.92rem;color:var(--c-text-muted)">Укажите имя и Email, чтобы комментировать публикации и собирать знаки отличия.</p>
      <div style="display:grid;gap:10px;margin-bottom:14px">
        <input id="obsName" class="input" placeholder="Ваше имя (например: Иван Петров)" value="${this.observerProfile.name !== 'Гость Наблюдатель' ? this.observerProfile.name : ''}">
        <input id="obsEmail" class="input" type="email" placeholder="Ваш Email (ключ для учета ачивок)">
      </div>
      <button class="btn btn-primary" onclick="app.saveObserverLogin()">Войти в дискуссию</button>`;
    document.getElementById("modalBackdrop").classList.add("open");
  },

  saveObserverLogin() {
    const name = document.getElementById("obsName").value.trim() || "Наблюдатель";
    const email = document.getElementById("obsEmail").value.trim() || "observer@demo.ru";
    this.observerProfile = { name, email };
    this.currentRole = "observer";
    document.getElementById("roleSwitcher").value = "observer";
    if (!this.state.users.some(u => u.id === email)) {
      this.state.users.push({ id: email, fullName: name, role: "observer", verified: false, impactCount: 0 });
    }
    this.saveState();
    this.closeModal();
    this.toast(`Добро пожаловать, ${name}!`);
    this.render();
  },

  closeModal() { document.getElementById("modalBackdrop").classList.remove("open"); },

  exportDemoJson() {
    const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "golos_uchenogo_demo.json";
    a.click();
    this.toast("Демо-база выгружена в JSON");
  },

  resetDemo() {
    localStorage.removeItem(CONFIG.STORAGE_KEY);
    this.state = structuredClone(DEFAULT_DATA);
    this.bookmarks = [];
    this.toast("Состояние сброшено к исходным заглушкам");
    this.render();
  }
};

window.addEventListener("DOMContentLoaded", () => app.init());
