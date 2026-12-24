// Theme selection and data backup tools.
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
  dialog.innerHTML = `<form method="dialog" id="settings-form">
    <h2>الإعدادات</h2>
    <h3>مظهر التطبيق</h3>
    <label class="theme-choice"><input type="radio" name="visual-theme" value="colorful"><span class="theme-swatch colorful"></span> النمط الفاتح</label>
    <label class="theme-choice"><input type="radio" name="visual-theme" value="gaming"><span class="theme-swatch gaming"></span> النمط المظلم</label>
    <p>يُحفظ اختيار المظهر تلقائيًا.</p>
    <hr>
    <h3>البيانات</h3>
    <p>احفظي نسخة احتياطية من محاولاتك ومجموعاتك وسجلاتها، أو استعيديها من ملف سابق.</p>
    <div class="settings-data-actions">
      <button type="button" id="export-data-button">تصدير البيانات</button>
      <button type="button" id="import-data-button">استيراد نسخة</button>
      <input type="file" id="import-data-file" accept="application/json,.json" hidden>
    </div>
    <p id="backup-status" role="status" aria-live="polite"></p>
    <button type="submit">إغلاق</button>
  </form>`;
  document.body.append(dialog);

  button.addEventListener('click', () => {
    dialog.querySelectorAll('input[name="visual-theme"]').forEach(input => {
      input.checked = input.value === document.body.dataset.theme;
    });
    dialog.showModal();
  });
  dialog.addEventListener('change', event => {
    if (event.target.name !== 'visual-theme' || !valid(event.target.value)) return;
    apply(event.target.value);
    try { localStorage.setItem(key, event.target.value); } catch (_) {}
  });

  const status = dialog.querySelector('#backup-status');
  const requestAll = (store) => new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  dialog.querySelector('#export-data-button').addEventListener('click', async () => {
    try {
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('AlMiAhDB', 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const tx = database.transaction(['attempts','attemptLogs','groups'], 'readonly');
      const [attempts, attemptLogs, groups] = await Promise.all([
        requestAll(tx.objectStore('attempts')),
        requestAll(tx.objectStore('attemptLogs')),
        requestAll(tx.objectStore('groups'))
      ]);
      const backup = { app:'100trys', version:1, exportedAt:new Date().toISOString(), attempts, attemptLogs, groups };
      const blob = new Blob([JSON.stringify(backup, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = '100trys-backup-' + new Date().toISOString().slice(0,10) + '.json';
      a.click(); URL.revokeObjectURL(url);
      status.textContent = 'تم تصدير النسخة الاحتياطية.';
      database.close();
    } catch (error) { status.textContent = 'تعذر تصدير البيانات: ' + error.message; }
  });

  const fileInput = dialog.querySelector('#import-data-file');
  dialog.querySelector('#import-data-button').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== '100trys' || data.version !== 1 ||
          !Array.isArray(data.attempts) || !Array.isArray(data.attemptLogs) || !Array.isArray(data.groups)) {
        throw new Error('صيغة الملف غير صحيحة أو غير مدعومة.');
      }
      if (!confirm('سيستبدل الاستيراد جميع البيانات الحالية بالبيانات الموجودة في النسخة. هل تريدين المتابعة؟')) return;
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('AlMiAhDB', 1);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      await new Promise((resolve, reject) => {
        const tx = database.transaction(['attempts','attemptLogs','groups'], 'readwrite');
        for (const name of ['attempts','attemptLogs','groups']) tx.objectStore(name).clear();
        for (const item of data.attempts) tx.objectStore('attempts').put(item);
        for (const item of data.attemptLogs) tx.objectStore('attemptLogs').put(item);
        for (const item of data.groups) tx.objectStore('groups').put(item);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
      database.close();
      status.textContent = 'تم استيراد البيانات. جارٍ تحديث الصفحة...';
      window.dispatchEvent(new Event('100trys-data-restored'));
      setTimeout(() => location.reload(), 400);
    } catch (error) { status.textContent = 'تعذر استيراد النسخة: ' + error.message; }
    finally { fileInput.value = ''; }
  });
})();