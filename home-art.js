// Home illustration and live progress, independent of stored attempts.
(() => {
  const header = document.querySelector("header");
  const home = document.getElementById("home-page");
  const subtitle = header.querySelector("p");
  const hero = document.createElement("section");
  hero.className = "home-hero";
  hero.innerHTML = '<div class="hero-art" aria-hidden="true"></div><div class="hero-copy"><h2>مستعدة لمحاولة جديدة؟</h2></div>';
  hero.querySelector(".hero-copy").append(subtitle);
  header.after(hero);
  const actions = home.querySelector(".home-actions");
  for (const [id, icon, label] of [["new-group-button","👥","مجموعة جديدة"],["new-attempt","＋","محاولة جديدة"],["archive-button","🗃️","الأرشيف"]]) {
    const b = document.getElementById(id);
    b.innerHTML = '<span class="action-icon" aria-hidden="true">'+icon+'</span><span>'+label+'</span>';
    actions.append(b);
  }
  const progress = document.createElement("section");
  progress.className = "home-progress";
  progress.innerHTML = '<div class="home-ring"><span>0%</span></div><div class="home-progress-info"><strong>0 محاولة</strong><div class="home-track"><i></i></div><small>التقدم نحو الهدف</small></div>';
  actions.before(progress);
  const footer = document.createElement("footer");
  footer.className = "home-footer";
  footer.textContent = "كل محاولة تقربك من هدفك ❤️";
  home.append(footer);
  async function refresh() {
    const [all, groups] = await Promise.all([getAllAttempts(), getAllGroups()]);
    const active = all.filter(a => a.status === "active");
    const current = active.reduce((n,a) => n + Number(a.current || 0),0);
    const target = active.reduce((n,a) => n + Number(a.target || 0),0);
    const percent = target ? Math.min(100,Math.round(current/target*100)) : 0;
    progress.querySelector(".home-ring").style.setProperty("--progress",percent+"%");
    progress.querySelector(".home-ring span").textContent = percent+"%";
    progress.querySelector("strong").textContent = current+" / "+target+" محاولة";
    progress.querySelector("i").style.width = percent+"%";
    progress.querySelector("small").textContent = groups.length+" مجموعات · التقدم في المحاولات النشطة";
  }
  const original = window.renderAttempts;
  window.renderAttempts = async function(...args) {
    const result = await original.apply(this,args);
    await refresh();
    return result;
  };
  refresh().catch(console.error);
  const sync = () => {
    const visible = !home.hidden;
    hero.hidden = !visible;
    header.hidden = !visible;
  };
  new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:["hidden"]});
  sync();
  const title = hero.querySelector("h2");
  const setTitle = () => { title.textContent = document.body.dataset.theme === "gaming" ? "أنتِ على الطريق الصحيح!" : "مستعدة لمحاولة جديدة؟"; };
  new MutationObserver(setTitle).observe(document.body,{attributes:true,attributeFilter:["data-theme"]});
  setTitle();
  document.addEventListener("click",e => {
    document.querySelectorAll(".group-menu[open]").forEach(menu => { if (!menu.contains(e.target)) menu.open=false; });
  });
})();
