// Theme selection is independent of attempt data.
(() => {
  const key = '100trys-visual-theme';
  const valid = value => value === 'colorful' || value === 'gaming';
  function apply(value) {
    document.body.dataset.theme = valid(value) ? value : 'colorful';
  }
  let saved;
  try { saved = localStorage.getItem(key); } catch (_) {}
  apply(saved);
  const button = document.createElement('button');
  button.id = 'theme-settings-button';
  button.type = 'button';
  button.textContent = '⚙ الإعدادات';
  document.querySelector('header').append(button);
  const dialog = document.createElement('dialog');
  dialog.id = 'theme-dialog';
  dialog.innerHTML = `<form method="dialog">
    <h2>الإعدادات</h2><h3>مظهر التطبيق</h3>
    <label class="theme-choice"><input type="radio" name="visual-theme" value="colorful"><span class="theme-swatch colorful"></span> ملوّن وحيوي</label>
    <label class="theme-choice"><input type="radio" name="visual-theme" value="gaming"><span class="theme-swatch gaming"></span> الألعاب والإنجازات</label>
    <p>يُحفظ اختيار المظهر تلقائيًا.</p>
    <button type="submit">إغلاق</button>
  </form>`;
  document.body.append(dialog);
  button.addEventListener('click', () => {
    dialog.querySelectorAll('input').forEach(input => {
      input.checked = input.value === document.body.dataset.theme;
    });
    dialog.showModal();
  });
  dialog.addEventListener('change', event => {
    if (event.target.name !== 'visual-theme' || !valid(event.target.value)) return;
    apply(event.target.value);
    try { localStorage.setItem(key, event.target.value); } catch (_) {}
  });
})();
