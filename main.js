import { CONFIG, DEFAULT_DATA } from "./data.js";
import { Engine } from "./engine.js";
import { attachExtraViews } from "./views-extra.js";

const app = {
  state: null,
  tab: "home",
  homeView: "posts",
  activeProjectId: null,
  role: "team",
  observer: { name: "Наблюдатель", email: "" },
  bookmarks: [],

  init() {
    const saved = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.state = parsed.data || structuredClone(DEFAULT_DATA);
        this.bookmarks = parsed.bookmarks || [];
        if (parsed.observer) this.observer = parsed.observer;
      } catch (e) {
        this.state = structuredClone(DEFAULT_DATA);
      }
    } else {
      this.state = structuredClone(DEFAULT_DATA);
    }
    this.render();
  },

  save() {
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify({
      data: this.state,
      bookmarks: this.bookmarks,
      observer: this.observer
    }));
  },

  toast(msg) {
    const el = document.getElementById("toastBox");
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(this._t);
    this._t = setTimeout(() => { el.style.display = "none"; }, 3200);
  },

  user() {
    if (this.role === "team") return this.state.users.find(u => u.id === "test@example.ru");
    if (this.role === "expert") return this.state.users.find(u => u.id === "expert@example.ru");
    if (this.role === "observer") {
      return { id: this.observer.email || "obs@local", fullName: this.observer.name, role: "observer", verified: false };
    }
    return null;
  },

  setRole(r) {
    this.role = r;
    if (r === "observer" && !this.observer.email) this.openObserverLogin();
    this.render();
  },

  go(tab, projectId = null) {
    this.tab = tab;
    this.activeProjectId = projectId;
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    this.render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  chip(userId) {
    return Engine.renderUserChip(this.state.users.find(x => x.id === userId));
  },

  toggleBookmark(postId) {
    this.bookmarks = this.bookmarks.includes(postId)
      ? this.bookmarks.filter(id => id !== postId)
      : [...this.bookmarks, postId];
    this.save();
    this.toast(this.bookmarks.includes(postId) ? "Сохранено в закладки" : "Удалено из закладок");
    this.render();
  },

  render() {
    const root = document.getElementById("appRoot");
    if (this.tab === "home") root.innerHTML = this.viewHome();
    else if (this.tab === "project") root.innerHTML = this.viewProjectPage(this.activeProjectId);
    else if (this.tab === "experts") root.innerHTML = this.viewExperts();
    else if (this.tab === "profile") root.innerHTML = this.viewProfile();
    else if (this.tab === "editor") {
      root.innerHTML = this.viewEditor();
      this.mountEditor();
    }
  },
  viewHome() {
    const q = (document.getElementById("qSearch")?.value || "").toLowerCase();
    const rub = document.getElementById("qRubric")?.value || "all";
    const posts = this.state.publications.filter(p => {
      if (this.homeView === "bookmarks" && !this.bookmarks.includes(p.id)) return false;
      if (rub !== "all" && p.rubric !== rub) return false;
      if (q && !(`${p.title} ${p.lead} ${p.tags.join(" ")}`).toLowerCase().includes(q)) return false;
      return true;
    });
    const projects = this.state.projects.filter(pr => !q || (`${pr.title} ${pr.pitch} ${pr.domain}`).toLowerCase().includes(q));
    const rankedExperts = Engine.getRankedExperts(this.state.users);

    const topProjectsHtml = this.state.projects.map(pr =>
      '<div class="list-row"><div><a href="javascript:void(0)" style="font-weight:700;color:var(--c-dark)" onclick="window.app.go(\'project\',\'' + pr.id + '\')">' + pr.title + '</a>' +
      '<div style="font-size:.8rem;color:var(--c-muted)">' + pr.domain + ' • Оценок 360°: <b>' + pr.verified360Count + '</b></div></div><span class="pill pill-outline">' + pr.updatedAt + '</span></div>'
    ).join("");

    const topExpertsHtml = rankedExperts.map((ex, idx) =>
      '<div class="list-row"><div><div style="margin-bottom:4px"><span class="rank-num">' + (idx + 1) + '</span>' + this.chip(ex.id) + '</div>' +
      '<div style="font-size:.82rem;color:var(--c-muted)">' + ex.specialty + '</div>' +
      '<div style="font-size:.82rem;margin-top:2px"><b>Индекс пользы: ' + ex.impactCount + '</b> внедренных советов</div></div></div>'
    ).join("");

    const helpHtml = this.state.projects.filter(p => p.needHelp).map(pr =>
      '<div class="list-row"><div><a href="javascript:void(0)" style="font-weight:700;color:var(--c-dark)" onclick="window.app.go(\'project\',\'' + pr.id + '\')">' + pr.needHelp + '</a>' +
      '<div style="font-size:.8rem;color:var(--c-muted)">' + pr.title + '</div></div></div>'
    ).join("");

    const mainListHtml = this.homeView === "projects"
      ? projects.map(pr => this.cardProject(pr)).join("")
      : (posts.length ? posts.map(p => this.cardPost(p)).join("") : '<div class="card"><p style="margin:0;color:var(--c-muted)">Материалы не найдены.</p></div>');

    const rubricSelectHtml = this.homeView !== "projects"
      ? '<select id="qRubric" class="select" style="width:auto" onchange="window.app.render()">' +
        '<option value="all"' + (rub === "all" ? " selected" : "") + '>Все рубрики</option>' +
        '<option value="Честные грабли"' + (rub === "Честные грабли" ? " selected" : "") + '>Честные грабли</option>' +
        '<option value="Полевой тест"' + (rub === "Полевой тест" ? " selected" : "") + '>Полевой тест</option>' +
        '<option value="Релиз"' + (rub === "Релиз" ? " selected" : "") + '>Релиз</option></select>'
      : "";

    return `
      <div class="grid-70-30">
        <div>
          <div class="toolbar">
            <div class="seg">
              <button class="${this.homeView === 'posts' ? 'active' : ''}" onclick="window.app.homeView='posts';window.app.render()">Публикации (${this.state.publications.length})</button>
              <button class="${this.homeView === 'projects' ? 'active' : ''}" onclick="window.app.homeView='projects';window.app.render()">Проекты (${this.state.projects.length})</button>
              <button class="${this.homeView === 'bookmarks' ? 'active' : ''}" onclick="window.app.homeView='bookmarks';window.app.render()">Закладки (${this.bookmarks.length})</button>
            </div>
          </div>
          <div style="display:flex;gap:10px;margin-bottom:22px;flex-wrap:wrap">
            <input id="qSearch" class="input" style="flex:1;min-width:220px" placeholder="Поиск по проектам, гипотезам, тегам..." value="${q}" oninput="window.app.render()">
            ${rubricSelectHtml}
          </div>
          ${mainListHtml}
        </div>
        <aside>
          <div class="card"><h3 class="widget-title">Топ проектов по пульсу <span class="pill">24/7</span></h3>${topProjectsHtml}</div>
          <div class="card"><h3 class="widget-title">Топ сопровождающих <span class="pill">Рейтинг</span></h3>${topExpertsHtml}</div>
          <div class="card"><h3 class="widget-title">Ищут помощь сейчас</h3>${helpHtml}</div>
        </aside>
      </div>`;
  },
  cardPost(p) {
    const pr = this.state.projects.find(x => x.id === p.projectId);
    const cnt = this.state.comments.filter(c => c.postId === p.id).length;
    const min = Engine.calcReadingTime(p.bodyHtml);
    const saved = this.bookmarks.includes(p.id);
    const tagsHtml = p.tags.map(t => '<span class="pill pill-outline">#' + t + '</span>').join("") +
      (p.axesTagged || []).map(a => '<span class="pill">Ось: ' + a + '</span>').join("");
    return `
      <article class="card">
        <div class="meta-row">
          <div style="display:flex;align-items:center;gap:8px">${this.chip(p.authorId)} <span>•</span> <a href="javascript:void(0)" onclick="window.app.go('project','${p.projectId}')"><b>${pr ? pr.title : p.projectId}</b></a></div>
          <div><span class="pill">${p.rubric}</span> <span style="margin-left:6px">${p.date} • ~${min} мин. чтения</span></div>
        </div>
        <h2 class="card-title" onclick="window.app.openPostModal('${p.id}')">${p.title}</h2>
        <p style="margin:0 0 16px">${p.lead}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px">${tagsHtml}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid var(--c-border);flex-wrap:wrap;gap:10px">
          <button class="btn btn-primary btn-sm" onclick="window.app.openPostModal('${p.id}')">Читать полностью и обсудить (${cnt}) →</button>
          <div style="display:flex;gap:8px">
            <button class="btn btn-sm" onclick="window.app.toggleBookmark('${p.id}')">${saved ? '★ В закладках' : '☆ В закладки'}</button>
            <button class="btn btn-sm" onclick="window.app.toast('Ссылка скопирована!')">Поделиться</button>
          </div>
        </div>
      </article>`;
  },

  cardProject(pr) {
    const teamHtml = pr.team.map(m => this.chip(m.userId)).join("");
    return `
      <article class="card">
        <div class="meta-row">
          <div><span class="pill">${pr.domain}</span> <span class="pill pill-outline">${pr.stage}</span></div>
          <span>Обновлено: <b>${pr.updatedAt}</b> • Оценок 360°: <b>${pr.verified360Count}</b></span>
        </div>
        <h2 class="card-title" onclick="window.app.go('project','${pr.id}')">${pr.title}</h2>
        <p style="margin:0 0 14px">${pr.pitch}</p>
        <div class="axes-grid">
          <div class="axis-item"><label>Знания (${pr.axes.knowledge}%)</label><div class="bar-bg"><div class="bar-val" style="width:${pr.axes.knowledge}%"></div></div></div>
          <div class="axis-item"><label>Продукт (${pr.axes.product}%)</label><div class="bar-bg"><div class="bar-val" style="width:${pr.axes.product}%"></div></div></div>
          <div class="axis-item"><label>Рынок (${pr.axes.market}%)</label><div class="bar-bg"><div class="bar-val" style="width:${pr.axes.market}%"></div></div></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid var(--c-border);flex-wrap:wrap;gap:10px">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span style="font-size:.84rem;color:var(--c-muted)">Команда:</span> ${teamHtml}</div>
          <button class="btn btn-primary btn-sm" onclick="window.app.go('project','${pr.id}')">Открыть страницу проекта →</button>
        </div>
      </article>`;
  },

  viewProjectPage(projectId) {
    const pr = this.state.projects.find(x => x.id === projectId);
    if (!pr) return '<div class="card"><p>Проект не найден.</p><button class="btn" onclick="window.app.go(\'home\')">← Назад</button></div>';
    const posts = this.state.publications.filter(p => p.projectId === pr.id);
    const u = this.user();
    const teamLine = pr.team.map(m => this.chip(m.userId) + ' (' + m.projectRole + ')').join(" • ");
    const mentorsLine = pr.mentors.length ? pr.mentors.map(id => this.chip(id)).join(" ") : "Пока не назначены";
    const postsHtml = posts.length ? posts.map(p => this.cardPost(p)).join("") : '<div class="card"><p style="margin:0;color:var(--c-muted)">Публикаций пока нет.</p></div>';
    return `
      <div>
        <div style="margin-bottom:18px"><button class="btn btn-sm" onclick="window.app.go('home')">← Назад к ленте и проектам</button></div>
        <div class="card">
          <div class="meta-row">
            <div><span class="pill">${pr.domain}</span> <span class="pill pill-outline">${pr.stage}</span></div>
            <span>Обновлено: <b>${pr.updatedAt}</b> • Оценок 360°: <b>${pr.verified360Count}</b></span>
          </div>
          <h1 style="margin:0 0 12px;font-size:1.7rem;color:var(--c-dark)">${pr.title}</h1>
          <p style="font-size:1.05rem;margin:0 0 18px">${pr.pitch}</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">
            ${pr.projectUrl ? '<a class="btn btn-sm" href="' + pr.projectUrl + '" target="_blank">Сайт / прототип ↗</a>' : ''}
            ${u && u.role === 'expert' ? '<button class="btn btn-primary btn-sm" onclick="window.app.validate360(\'' + pr.id + '\')">Подтвердить проработку (360°)</button>' : ''}
            ${u && u.role === 'team' ? '<button class="btn btn-primary btn-sm" onclick="window.app.go(\'editor\')">+ Добавить публикацию</button>' : ''}
          </div>
          <div class="axes-grid">
            <div class="axis-item"><label>Знания (${pr.axes.knowledge}%)</label><div class="bar-bg"><div class="bar-val" style="width:${pr.axes.knowledge}%"></div></div></div>
            <div class="axis-item"><label>Продукт (${pr.axes.product}%)</label><div class="bar-bg"><div class="bar-val" style="width:${pr.axes.product}%"></div></div></div>
            <div class="axis-item"><label>Рынок (${pr.axes.market}%)</label><div class="bar-bg"><div class="bar-val" style="width:${pr.axes.market}%"></div></div></div>
          </div>
          <div style="margin:16px 0;font-size:.94rem">
            <div style="margin-bottom:6px"><b>Состав:</b> ${teamLine}</div>
            <div><b>Сопровождающие:</b> ${mentorsLine}</div>
          </div>
          ${pr.needHelp ? '<div style="padding:14px;background:var(--c-gold-soft);border:1px solid var(--c-gold);border-radius:8px;margin-top:14px"><b>Запрос команды:</b> ' + pr.needHelp + '</div>' : ''}
          ${pr.storyMapUrl ? '<div style="margin-top:22px"><h3 style="margin:0 0 8px;font-size:1.05rem">Карта пути (StoryMapJS)</h3><iframe class="storymap-frame" src="' + pr.storyMapUrl + '" loading="lazy"></iframe></div>' : ''}
        </div>
        <h3 style="margin:24px 0 14px">Хроника публикаций (${posts.length})</h3>
        ${postsHtml}
      </div>`;
  }
};

attachExtraViews(app);
window.app = app;
window.addEventListener("DOMContentLoaded", () => app.init());
