/* ============================================================================
   ДОПОЛНИТЕЛЬНЫЕ ЭКРАНЫ И МОДАЛЬНЫЕ ОКНА (ES6 Module: views-extra.js)
   © 2026 Елена Безгласная | Лицензия CC BY-NC-ND 4.0
============================================================================ */
import { CONFIG, DEFAULT_DATA } from "./data.js";
import { Engine } from "./engine.js";

export function attachExtraViews(app) {
  app.viewExperts = function () {
    const experts = Engine.getRankedExperts(this.state.users);
    return `
      <div>
        <div class="toolbar">
          <div><h1 style="margin:0;font-size:1.6rem">Витрина сопровождающих</h1><p style="margin:4px 0 0;color:var(--c-muted)">Рейтинг экспертов и наставников по Индексу реальной пользы.</p></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:20px">
          ${experts.map((ex, idx) => {
            const tags = Engine.getExpertProjectTags(ex.id, this.state.projects);
            const curated = this.state.projects.filter(p => (p.mentors || []).includes(ex.id));
            return `
              <div class="card" style="margin-bottom:0">
                <div class="meta-row">
                  <div><span class="rank-num">${idx + 1}</span>${this.chip(ex.id)}</div>
                  <span class="pill">${ex.openToRequests ? 'Открыт к запросам' : 'Занят'}</span>
                </div>
                <div style="font-weight:700;font-size:1.05rem;margin-bottom:6px">${ex.expertType}</div>
                <p style="margin:0 0 12px;color:var(--c-muted);font-size:.92rem">${ex.specialty}</p>
                <div style="background:var(--c-field);padding:12px;border-radius:8px;border:1px solid var(--c-border);margin-bottom:14px;font-size:.88rem">
                  <div><b>Индекс реальной пользы:</b> ${ex.impactCount} внедренных советов</div>
                  <div><b>Оценок 360°:</b> ${ex.reviews360Count}</div>
                  <div style="margin-top:6px"><b>Теги проектов:</b> ${tags.length ? tags.join(", ") : "Пока нет"}</div>
                </div>
                <div style="font-size:.88rem;margin-bottom:14px"><b>Проекты:</b> ${curated.map(p => `<div>• <a href="javascript:void(0)" onclick="window.app.go('project','${p.id}')">${p.title}</a></div>`).join("")}</div>
                <button class="btn btn-primary btn-sm" onclick="window.app.toast('Запрос на оценку 360° отправлен')">Запросить оценку 360°</button>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  };

  app.viewProfile = function () {
    const u = this.user();
    if (!u) return `<div class="card"><h2>Вы в режиме Гостя</h2><p>Выберите роль в правом верхнем углу шапки, чтобы открыть личный кабинет.</p></div>`;
    const achs = Engine.computeAchievements(u.id, this.state);
    const unlocked = achs.filter(a => a.unlocked).length;
    return `
      <div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px">
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">${this.chip(u.id)} <span class="pill">${u.role === 'expert' ? 'Эксперт / Наставник' : (u.role === 'observer' ? 'Наблюдатель' : 'Участник команды')}</span></div>
              <h1 style="margin:0 0 4px;font-size:1.5rem">${u.fullName}</h1>
              <p style="margin:0;color:var(--c-muted)">${u.specialty || 'Участник дискуссий на платформе'}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${u.role === 'team' ? `<button class="btn btn-primary btn-sm" onclick="window.app.go('editor')">+ Написать публикацию</button>` : ''}
              <button class="btn btn-sm" onclick="window.app.toast('Ссылка на профиль скопирована!')">Скопировать ссылку</button>
              <button class="btn btn-sm" onclick="window.app.resetDemo()">Сбросить демо</button>
            </div>
          </div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 6px">Витрина знаков отличия (Открыто: ${unlocked} из ${achs.length})</h3>
          <p style="margin:0 0 14px;font-size:.88rem;color:var(--c-muted)">Ачивки начисляются автоматически за публикации, комментарии (от 15 символов) и отметки пользы.</p>
          <div class="badges-grid">
            ${achs.map(a => `
              <div class="badge-card ${a.unlocked ? 'unlocked' : ''}">
                <div style="font-weight:700;margin-bottom:4px">${a.unlocked ? '🏆' : '🔒'} ${a.title}</div>
                <div style="font-size:.82rem;color:var(--c-muted);margin-bottom:6px">${a.desc}</div>
                <div style="font-size:.78rem;font-weight:700">${a.unlocked ? 'Получено ✓' : `Прогресс: ${a.displayCur} / ${a.target}`} • ${a.axis}</div>
              </div>`).join("")}
          </div>
        </div>
      </div>`;
  };
  app.viewEditor = function () {
    return `
      <div style="max-width:820px;margin:0 auto">
        <div style="margin-bottom:16px"><button class="btn btn-sm" onclick="window.app.go('profile')">← Назад в кабинет</button></div>
        <div class="card">
          <div class="toolbar">
            <h2 style="margin:0">Редакция публикации</h2>
            <button class="btn btn-sm" onclick="window.app.insertRakeTemplate()">Шаблон «Честные грабли»</button>
          </div>
          <div style="display:grid;gap:12px;margin-bottom:14px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div><label style="font-size:.82rem;font-weight:700">Проект</label><select id="edProject" class="select">${this.state.projects.map(p => `<option value="${p.id}">${p.title}</option>`).join("")}</select></div>
              <div><label style="font-size:.82rem;font-weight:700">Рубрика</label><select id="edRubric" class="select"><option value="Честные грабли">Честные грабли</option><option value="Полевой тест">Полевой тест</option><option value="Релиз">Релиз</option></select></div>
            </div>
            <input id="edTitle" class="input" placeholder="Заголовок статьи (обязательно)">
            <input id="edLead" class="input" placeholder="Короткий анонс-лид для карточки на главной (обязательно)">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <input id="edProjectUrl" class="input" placeholder="Ссылка на сайт / прототип (необязательно)">
              <input id="edStoryMap" class="input" placeholder="Ссылка на карту StoryMapJS (необязательно)">
            </div>
            <input id="edTags" class="input" placeholder="Теги через запятую (CustDev, Гипотезы, MVP)">
          </div>
          <div id="editorjs" class="editor-box"></div>
          <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <span style="font-size:.82rem;color:var(--c-muted)">Минимум ${CONFIG.MIN_POST_CHARS} символов текста.</span>
            <button class="btn btn-primary" onclick="window.app.publishPost()">Опубликовать материал</button>
          </div>
        </div>
      </div>`;
  };

  app.mountEditor = function () {
    document.getElementById("editorjs").innerHTML = `<textarea id="fallbackBody" class="textarea" style="min-height:190px" placeholder="Напишите текст вашей публикации (минимум 150 символов)..."></textarea>`;
  };

  app.insertRakeTemplate = function () {
    document.getElementById("edRubric").value = "Честные грабли";
    if (!document.getElementById("edTitle").value) document.getElementById("edTitle").value = "Разбор ошибки: какие выводы мы сделали после проверки гипотезы";
    const box = document.getElementById("fallbackBody");
    if (box) {
      box.value = "1. В чем заключалась исходная гипотеза:\nОпишите, во что верила команда до начала проверки.\n\n2. Как проверяли и что пошло не так:\nУкажите количество интервью или замеров и факты.\n\n3. Какой вывод сделали и что меняем:\nОпишите следующий шаг проекта.";
    }
    this.toast("Шаблон «Честные грабли» загружен");
  };

  app.publishPost = function () {
    const u = this.user();
    const projectId = document.getElementById("edProject").value;
    const rubric = document.getElementById("edRubric").value;
    const title = document.getElementById("edTitle").value.trim();
    const lead = document.getElementById("edLead").value.trim();
    const projectUrl = document.getElementById("edProjectUrl").value.trim();
    const storyMapUrl = document.getElementById("edStoryMap").value.trim();
    const tags = document.getElementById("edTags").value.split(",").map(s => s.trim()).filter(Boolean);
    const plainText = document.getElementById("fallbackBody")?.value.trim() || "";

    if (!title || !lead || plainText.length < CONFIG.MIN_POST_CHARS) {
      this.toast(`Заполните заголовок, лид и текст (от ${CONFIG.MIN_POST_CHARS} символов)!`);
      return;
    }

    const bodyHtml = plainText.split("\n\n").map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
    this.state.publications.unshift({
      id: "POST-" + (this.state.publications.length + 1),
      projectId, authorId: u.id, rubric, title, lead, bodyHtml,
      tags: tags.length ? tags : [rubric],
      axesTagged: rubric === "Релиз" ? ["Продукт"] : ["Знания", "Рынок"],
      projectUrl, storyMapUrl, date: "Сегодня", status: "Опубликовано"
    });
    const pr = this.state.projects.find(p => p.id === projectId);
    if (pr) {
      pr.updatedAt = "Только что";
      if (projectUrl) pr.projectUrl = projectUrl;
      if (storyMapUrl) pr.storyMapUrl = storyMapUrl;
    }
    this.save();
    this.toast("Публикация добавлена в ленту!");
    this.go("home");
  };

  app.openPostModal = function (postId) {
    const p = this.state.publications.find(x => x.id === postId);
    if (!p) return;
    const comments = this.state.comments.filter(c => c.postId === p.id);
    const u = this.user();
    document.getElementById("modalContent").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px">
        <div><div style="margin-bottom:8px">${this.chip(p.authorId)} <span class="pill">${p.rubric}</span> <span style="font-size:.85rem;color:var(--c-muted)">${p.date}</span></div><h2 style="margin:0">${p.title}</h2></div>
        <button class="btn btn-sm" onclick="window.app.closeModal()">✕ Закрыть</button>
      </div>
      <div style="line-height:1.7;margin-bottom:20px">${p.bodyHtml}</div>
      <div style="border-top:1px solid var(--c-border);padding-top:16px">
        <h3 style="margin:0 0 12px">Обсуждение (${comments.length})</h3>
        ${comments.map(c => `<div style="padding:12px;border-radius:8px;background:var(--c-field);border:1px solid var(--c-border);margin-bottom:10px"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><div>${this.chip(c.authorId)} <span style="font-size:.8rem;color:var(--c-muted)">${c.date}</span></div>${c.helpful ? `<span class="pill">✓ Помогло на практике</span>` : (u && u.role === 'team' ? `<button class="btn btn-sm" onclick="window.app.markHelpful('${c.id}','${p.id}')">Отметить «Помогло»</button>` : '')}</div><p style="margin:0">${c.text}</p></div>`).join("")}
        ${u ? `<textarea id="cText" class="textarea" style="min-height:70px;margin:10px 0" placeholder="Комментарий (от 15 символов для ачивки)..."></textarea><button class="btn btn-primary btn-sm" onclick="window.app.addComment('${p.id}','${p.projectId}')">Отправить</button>` : `<p style="font-size:.9rem;color:var(--c-muted)">Выберите роль в шапке сайта, чтобы комментировать.</p>`}
      </div>`;
    document.getElementById("modalBackdrop").classList.add("open");
  };

  app.addComment = function (postId, projectId) {
    const u = this.user();
    const text = document.getElementById("cText").value.trim();
    if (!text) return;
    this.state.comments.push({ id: "COM-" + (this.state.comments.length + 1), postId, projectId, authorId: u.id, text, date: "Только что", helpful: false });
    this.save();
    this.toast("Комментарий добавлен!");
    this.openPostModal(postId);
    this.render();
  };

  app.markHelpful = function (cid, pid) {
    const c = this.state.comments.find(x => x.id === cid);
    if (!c || c.helpful) return;
    c.helpful = true;
    const au = this.state.users.find(u => u.id === c.authorId);
    if (au) au.impactCount = (au.impactCount || 0) + 1;
    this.save();
    this.toast("Индекс пользы автора обновлен!");
    this.openPostModal(pid);
    this.render();
  };

  app.validate360 = function (pid) {
    const pr = this.state.projects.find(x => x.id === pid);
    const u = this.user();
    if (!pr || !u) return;
    pr.verified360Count++;
    u.reviews360Count = (u.reviews360Count || 0) + 1;
    if (!pr.mentors.includes(u.id)) pr.mentors.push(u.id);
    this.save();
    this.toast("Оценка 360° зафиксирована!");
    this.render();
  };

  app.openObserverLogin = function () {
    document.getElementById("modalContent").innerHTML = `<div style="display:flex;justify-content:space-between;margin-bottom:14px"><h2 style="margin:0">Вход наблюдателя</h2><button class="btn btn-sm" onclick="window.app.closeModal()">✕</button></div><input id="oName" class="input" style="margin-bottom:10px" placeholder="Ваше имя"><input id="oEmail" class="input" style="margin-bottom:14px" placeholder="Ваш Email"><button class="btn btn-primary" onclick="window.app.saveObserver()">Войти</button>`;
    document.getElementById("modalBackdrop").classList.add("open");
  };

  app.saveObserver = function () {
    this.observer = { name: document.getElementById("oName").value.trim() || "Наблюдатель", email: document.getElementById("oEmail").value.trim() || "obs@demo.ru" };
    this.role = "observer";
    document.getElementById("roleSwitcher").value = "observer";
    this.save();
    this.closeModal();
    this.render();
  };

  app.closeModal = function () { document.getElementById("modalBackdrop").classList.remove("open"); };
  app.resetDemo = function () { localStorage.removeItem(CONFIG.STORAGE_KEY); this.state = structuredClone(DEFAULT_DATA); this.bookmarks = []; this.toast("Демо-база сброшена"); this.render(); };
}
