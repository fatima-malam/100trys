// Home illustration and live progress, independent of stored attempts.
(() => {
  const header = document.querySelector("header");
  const home = document.getElementById("home-page");
  const subtitle = header.querySelector("p");
  const hero = document.createElement("section");
  hero.className = "home-hero";
  hero.innerHTML = '<div class="hero-art" aria-hidden="true"></div><div class="hero-copy"><h2>مستعدة لمحاولة جديدة؟</h2></div>';
  hero.querySelector(".hero-copy").append(subtitle);
  subtitle.textContent = "كل محاولة تقربك من هدفك";
  header.after(hero);
  const actions = home.querySelector(".home-actions");
  for (const [id, icon, label] of [["new-group-button","👥","مجموعة جديدة"],["new-attempt","＋","محاولة جديدة"],["archive-button","🗃️","الأرشيف"]]) {
    const b = document.getElementById(id);
    b.innerHTML = '<span class="action-icon" aria-hidden="true">'+icon+'</span><span>'+label+'</span>';
    actions.append(b);
  }
  const footer = document.createElement("footer");
  footer.className = "home-footer";
  footer.textContent = "أنتِ تبذلين جهدًا رائعًا! ❤️";
  home.append(footer);
  const sync = () => {
    const visible = !home.hidden;
    hero.hidden = !visible;
    header.hidden = !visible;
  };
  new MutationObserver(sync).observe(home,{attributes:true,attributeFilter:["hidden"]});
  sync();
  const title = hero.querySelector("h2");
  const setTitle = () => {
    const gaming = document.body.dataset.theme === "gaming";
    title.textContent = gaming ? "أنتِ على الطريق الصحيح!" : "مستعدة لمحاولة جديدة؟";
    subtitle.textContent = gaming ? "مائة محاولة... وأنتِ أقرب للهدف" : "كل محاولة تقربك من هدفك";
    footer.textContent = gaming ? "مستقبلك مليء بالإنجازات!" : "أنتِ تبذلين جهدًا رائعًا! ❤️";
  };
  new MutationObserver(setTitle).observe(document.body,{attributes:true,attributeFilter:["data-theme"]});
  setTitle();
  document.addEventListener("click",e => {
    document.querySelectorAll(".group-menu[open]").forEach(menu => { if (!menu.contains(e.target)) menu.open=false; });
  });
})();
