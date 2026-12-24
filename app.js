const homePage =
    document.getElementById("home-page");

const attemptPage =
    document.getElementById("attempt-page");

const groupPage =
    document.getElementById("group-page");

const groupBackButton =
    document.getElementById("group-back-button");

const groupPageTitle =
    document.getElementById("group-page-title");

const groupAttemptsList =
    document.getElementById("group-attempts-list");
const archivePage =
    document.getElementById("archive-page");

const archiveButton =
    document.getElementById("archive-button");

const archiveBackButton =
    document.getElementById("archive-back-button");

const archiveList =
    document.getElementById("archive-list");

const archiveFilters =
    document.querySelectorAll(".archive-filter");
const attemptsList =
    document.getElementById("attempts-list");

const groupsList =
    document.getElementById("groups-list");

const newGroupButton =
    document.getElementById("new-group-button");

const newGroupDialog =
    document.getElementById("new-group-dialog");

const newGroupForm =
    document.getElementById("new-group-form");

const cancelGroupDialog =
    document.getElementById("cancel-group-dialog");

const newAttemptButton =
    document.getElementById("new-attempt");

const dialog =
    document.getElementById("new-attempt-dialog");

const form =
    document.getElementById("new-attempt-form");

const cancelDialog =
    document.getElementById("cancel-dialog");

const backButton =
    document.getElementById("back-button");

const attemptDetails =
    document.getElementById("attempt-details");



// إيموجيات المحاولات
// إيموجيات المحاولات حسب التصنيف
const emojiCategories = [
    ["الأهداف والإنجاز", ["🎯", "⭐", "🏆", "🥇", "🏅", "🏁", "🚩", "🎖️", "💎", "👑", "🔥", "💪"]],
    ["التعلم والكتابة", ["📚", "📖", "✍️", "📝", "📓", "📔", "📒", "📑", "🖊️", "✏️", "🧠", "🎓", "🔍", "💡"]],
    ["الفن والإبداع", ["🎨", "🖌️", "🖍️", "🎭", "🎬", "🎥", "📷", "📸", "🎵", "🎶", "🎹", "🎸", "🎤", "🧩", "🧶"]],
    ["التقنية والألعاب", ["💻", "🖥️", "⌨️", "🖱️", "📱", "🤖", "🎮", "🕹️", "👾", "🛠️", "⚙️", "🚀"]],
    ["الصحة والحركة", ["🏃‍♀️", "🚶‍♀️", "🧘‍♀️", "🏋️‍♀️", "🚴‍♀️", "🏊‍♀️", "🤸‍♀️", "❤️", "💧", "🍎", "🥗", "😴"]],
    ["الطبيعة", ["🌱", "🌿", "🌳", "🌻", "🌷", "🌸", "🌼", "🍀", "🍁", "🌵", "🌈", "☀️", "🌙", "🌟", "🌊", "🦋"]],
    ["الحياة اليومية", ["🧹", "🧼", "🧺", "🏠", "🛏️", "☕", "🍵", "🍳", "🍞", "🧴", "🪴", "🛒", "🗓️", "⏰", "🧭"]],
    ["المشاعر والرموز", ["😊", "😎", "🥰", "🤩", "🥳", "🤔", "😌", "🫶", "💜", "💙", "💚", "✨", "⚡", "🔮", "🎉"]]
];
const attemptEmojis = emojiCategories.flatMap(([, emojis]) => emojis);

function emojiOptions(selected = "") {
    return '<option value="">بدون إيموجي</option>' +
        emojiCategories.map(([category, emojis]) =>
            `<optgroup label="${category}">` + emojis.map(emoji =>
                `<option value="${emoji}" ${emoji === selected ? "selected" : ""}>${emoji}</option>`
            ).join("") + "</optgroup>"
        ).join("");
}

function attemptTitle(attempt) {
    const emoji = attemptEmojis.includes(attempt.emoji) ? attempt.emoji + " " : "";
    return emoji + escapeHTML(attempt.name);
}

// المحاولة المفتوحة حاليًا
let currentAttemptId = null;
let currentGroupId = null;



// بدء التطبيق
async function init() {

    await openDatabase();

    await renderAttempts();

}



// عرض المجموعات والمحاولات النشطة في الصفحة الرئيسية
async function renderAttempts() {
    const [allAttempts, groups] = await Promise.all([
        getAllAttempts(),
        getAllGroups()
    ]);

    const activeAttempts = allAttempts.filter(
        attempt => attempt.status === "active"
    );

    groupsList.innerHTML = "";

    if (groups.length === 0) {
        groupsList.innerHTML = '<p class="groups-empty">لم تنشئي مجموعات بعد.</p>';
    } else {
        groups.forEach(group => {
            const count = activeAttempts.filter(
                attempt => attempt.groupId === group.id
            ).length;

            const card = document.createElement("article");
            card.className = "group-card";
            card.innerHTML = `
                <button class="group-open-button" type="button" aria-label="فتح ${escapeHTML(group.name)}">
                    <span class="group-symbol" aria-hidden="true">${attemptEmojis.includes(group.emoji) ? group.emoji : "📁"}</span>
                    <span class="group-name">${escapeHTML(group.name)}</span>
                    <span class="group-count">${count} محاولة</span>
                </button>
                <details class="group-menu">
                    <summary aria-label="خيارات المجموعة">⋮</summary>
                    <div class="group-menu-items">
                        <button class="group-rename-button" type="button">تعديل الاسم</button>
                        <button class="group-icon-button" type="button">تغيير الأيقونة</button>
                        <button class="group-delete-button" type="button">حذف</button>
                    </div>
                </details>
            `;
            card.querySelector(".group-open-button").addEventListener("click", () => openGroup(group.id));

            card.querySelector(".group-rename-button").addEventListener(
                "click",
                async () => {
                    const newName = prompt("اكتبي الاسم الجديد للمجموعة:", group.name);
                    if (newName === null) return;

                    const trimmedName = newName.trim();
                    if (!trimmedName) {
                        alert("اسم المجموعة لا يمكن أن يكون فارغًا.");
                        return;
                    }

                    await renameGroup(group.id, trimmedName);
                    await renderAttempts();
                }
            );

            card.querySelector(".group-icon-button").addEventListener("click", async () => {
                const icon = prompt("اكتبي أي إيموجي لأيقونة المجموعة:", group.emoji || "📁");
                if (icon === null) return;
                const selected = Array.from(icon.trim()).slice(0, 4).join("");
                if (!selected) { alert("أدخلي إيموجي صالحًا."); return; }
                await setGroupIcon(group.id, selected);
                await renderAttempts();
            });

            card.querySelector(".group-delete-button").addEventListener(
                "click",
                async () => {
                    const confirmed = confirm(
                        `هل تريدين حذف مجموعة "${group.name}"؟ ستُنقل جميع محاولاتها إلى «غير مصنفة»، ولن تُحذف المحاولات أو سجلاتها.`
                    );
                    if (!confirmed) return;

                    await deleteGroup(group.id);
                    await renderAttempts();
                }
            );

            groupsList.appendChild(card);
        });
    }

    const uncategorizedAttempts = activeAttempts.filter(
        attempt => !attempt.groupId
    );

    attemptsList.innerHTML = "";

    if (uncategorizedAttempts.length === 0) {
        attemptsList.innerHTML = `
            <div class="empty">
                <p>لا توجد محاولات غير مصنفة.</p>
            </div>
        `;
        return;
    }

    uncategorizedAttempts.forEach(attempt => {
        const card = document.createElement("article");
        card.className = "attempt-card";
        card.innerHTML = `
            <div class="attempt-info">
                <h3>${attemptTitle(attempt)}</h3>
                <p>${attempt.current} / ${attempt.target}</p>
            </div>
            <button class="increment-button">＋ محاولة</button>
        `;

        card.querySelector(".attempt-info").addEventListener(
            "click",
            () => openAttempt(attempt.id)
        );

        card.querySelector(".increment-button").addEventListener(
            "click",
            async event => {
                event.stopPropagation();
                const freshAttempt = await getAttempt(attempt.id);
                await addAttemptWithLimit(freshAttempt);
                await renderAttempts();
            }
        );

        attemptsList.appendChild(card);
    });
}


// فتح صفحة المجموعة
async function openGroup(groupId) {
    currentGroupId = groupId;

    homePage.hidden = true;
    attemptPage.hidden = true;
    groupPage.hidden = false;

    await renderGroupPage();
}


// عرض المحاولات التابعة للمجموعة
async function renderGroupPage() {
    const [group, allAttempts] = await Promise.all([
        getGroup(currentGroupId),
        getAllAttempts()
    ]);

    if (!group) {
        goHome();
        return;
    }

    groupPageTitle.textContent = group.name;
    groupAttemptsList.innerHTML = "";

    const groupAttempts = allAttempts.filter(
        attempt =>
            attempt.groupId === group.id &&
            attempt.status === "active"
    );

    if (groupAttempts.length === 0) {
        groupAttemptsList.innerHTML = `
            <div class="empty">
                <p>لا توجد محاولات في هذه المجموعة بعد.</p>
            </div>
        `;
        return;
    }

    groupAttempts.forEach(attempt => {
        const card = document.createElement("article");
        card.className = "attempt-card";

        card.innerHTML = `
            <div class="attempt-info">
                <h3>${attemptTitle(attempt)}</h3>
                <p>${attempt.current} / ${attempt.target}</p>
            </div>
            <button class="increment-button">＋ محاولة</button>
        `;

        card.querySelector(".attempt-info").addEventListener(
            "click",
            () => openAttempt(attempt.id, true)
        );

        card.querySelector(".increment-button").addEventListener(
            "click",
            async event => {
                event.stopPropagation();
                const freshAttempt = await getAttempt(attempt.id);
                await addAttemptWithLimit(freshAttempt);
                await renderGroupPage();
            }
        );

        groupAttemptsList.appendChild(card);
    });
}


// العودة من صفحة المجموعة
groupBackButton.addEventListener("click", () => {
    groupPage.hidden = true;
    homePage.hidden = false;
    currentGroupId = null;
    renderAttempts();
});


// فتح صفحة المحاولة
async function openAttempt(id, fromGroup = false) {

    if (!fromGroup) {
        currentGroupId = null;
    }

    currentAttemptId = id;


    homePage.hidden = true;

    attemptPage.hidden = false;
    groupPage.hidden = true;


    await renderAttemptPage();

}



// رسم صفحة المحاولة
async function renderAttemptPage() {

    const attempt =
        await getAttempt(
            currentAttemptId
        );


    if (!attempt) {

        goHome();

        return;
    }


    const logs =
        await getAttemptLogs(
            attempt.id
        );

    const groups = await getAllGroups();

    const groupOptions = groups.map(group => `
        <option value="${escapeHTML(group.id)}" ${attempt.groupId === group.id ? "selected" : ""}>
            ${escapeHTML(group.name)}
        </option>
    `).join("");


    const remaining =
        Math.max(
            attempt.target -
            attempt.current,
            0
        );


    const percentage =
        Math.min(
            (attempt.current /
                attempt.target) *
                100,
            100
        );


    attemptDetails.innerHTML = `

        <div class="attempt-header">

            <h2>
                ${attemptTitle(attempt)}
            </h2>

            <p class="attempt-counter">
                ${attempt.current}
                /
                ${attempt.target}
            </p>

            <p class="remaining">
                ${remaining}
                محاولة متبقية
            </p>

            <div class="progress">

                <div
                    class="progress-bar"
                    style="width: ${percentage}%"
                ></div>

            </div>

            <div class="attempt-settings">
                <label>الإيموجي
                    <select id="edit-attempt-emoji">${emojiOptions(attempt.emoji || "")}</select>
                </label>
                <label>المجموعة
                    <select id="attempt-current-group">
                        <option value="">غير مصنفة</option>
                        ${groupOptions}
                    </select>
                </label>
            </div>

           <button
    id="big-increment-button"
    class="big-increment-button"
>
    ＋
    <span>محاولة</span>
</button>

<button
    id="finish-attempt-button"
    class="finish-attempt-button"
>
    إنهاء المحاولة
</button>

<div
    id="finish-options"
    class="finish-options"
    hidden
>
    <h3>ماذا حدث؟</h3>

    <p>
        وصلتِ إلى
        <strong>${attempt.current}</strong>
        من
        <strong>${attempt.target}</strong>
        محاولة.
    </p>

    <div class="finish-buttons">

        <button
            id="success-button"
            data-action="success"
        >
            🎉 نجحت
        </button>

        <button
            id="abandon-button"
            data-action="abandoned"
        >
            🏳️ استسلمت
        </button>

    </div>
</div>


        </div>


        <section class="history-section">

            <div class="section-header">

                <h3>
                    سجل المحاولات
                </h3>

                <span>
                    ${logs.length}
                    محاولة
                </span>

            </div>


            <div
                id="attempt-history"
                class="attempt-history"
            ></div>

        </section>
    `;


    const history =
        document.getElementById(
            "attempt-history"
        );


    if (logs.length === 0) {

        history.innerHTML = `
            <div class="empty">
                <p>
                    لم تسجلي أي محاولة بعد.
                </p>
            </div>
        `;

    } else {

        logs.forEach(log => {

            const item =
                createLogElement(log);


            const details = document.createElement("details");
            details.className = "history-entry";
            const summary = document.createElement("summary");
            summary.textContent = `المحاولة #${log.attemptNumber} — ${new Date(log.createdAt).toLocaleDateString("ar-SA")}`;
            details.append(summary, item);
            history.appendChild(details);

        });

    }


    if (attempt.current >= attempt.target) document.getElementById("big-increment-button").textContent = "تحديد النتيجة أو التمديد";

    document.getElementById("edit-attempt-emoji").addEventListener("change", async event => {
        const fresh = await getAttempt(currentAttemptId);
        fresh.emoji = event.target.value;
        await updateAttempt(fresh);
        await renderAttemptPage();
    });

    document.getElementById("attempt-current-group").addEventListener("change", async event => {
        const fresh = await getAttempt(currentAttemptId);
        fresh.groupId = event.target.value || null;
        await updateAttempt(fresh);
    });

    document
        .getElementById(
            "big-increment-button"
        )
        .addEventListener(
            "click",
            async () => {

                const freshAttempt =
                    await getAttempt(
                        currentAttemptId
                    );


                await addAttemptWithLimit(freshAttempt);


                await renderAttemptPage();

            }
        );

        const finishButton =
    document.getElementById(
        "finish-attempt-button"
    );

const finishOptions =
    document.getElementById(
        "finish-options"
    );


// إظهار خيارات إنهاء المحاولة
finishButton.addEventListener(
    "click",
    () => {

        finishOptions.hidden =
            !finishOptions.hidden;

    }
);


// النجاح
document
    .getElementById("success-button")
    .addEventListener(
        "click",
        async () => {

            const freshAttempt =
                await getAttempt(
                    currentAttemptId
                );

            freshAttempt.status =
                "success";

            freshAttempt.completedAt =
                new Date().toISOString();

            await updateAttempt(
                freshAttempt
            );

            alert(
                "🎉 رائع! تم تسجيل المحاولة كناجحة."
            );

            goHome();

        }
    );


// الاستسلام
document
    .getElementById("abandon-button")
    .addEventListener(
        "click",
        async () => {

            const confirmed =
                confirm(
                    "هل أنتِ متأكدة من إنهاء هذه المحاولة والاستسلام؟"
                );

            if (!confirmed) {
                return;
            }

            const freshAttempt =
                await getAttempt(
                    currentAttemptId
                );

            freshAttempt.status =
                "abandoned";

            freshAttempt.completedAt =
                new Date().toISOString();

            await updateAttempt(
                freshAttempt
            );

            goHome();

        }
    );



}



// إنشاء عنصر سجل محاولة
function createLogElement(log) {

    const article =
        document.createElement("article");


    article.className = "log-card";


    const date =
        new Date(log.createdAt);


    const dateText =
        date.toLocaleString(
            "ar-SA",
            {
                dateStyle: "medium",
                timeStyle: "short"
            }
        );


    let resultText =
        "لم تُحدد النتيجة بعد";


    if (log.result === "success") {
        resultText = "نجحت";
    }

    if (log.result === "failure") {
        resultText = "فشلت";
    }

    if (log.result === "improved") {
        resultText = "تحسن";
    }

    if (log.result === "neutral") {
        resultText = "محاولة";
    }


    article.innerHTML = `

        <div class="log-header">

            <strong>
                المحاولة #${log.attemptNumber}
            </strong>

            <time>
                ${dateText}
            </time>

        </div>





        <label>
            الملاحظة

            <textarea
                class="log-note"
                placeholder="ماذا حدث في هذه المحاولة؟"
            >${escapeHTML(log.note || "")}</textarea>
        </label>


        <label>
            النتيجة
            <select class="log-result-select">
                <option value="">لم أحدد</option>
                <option value="success">نجحت</option>
                <option value="failure">فشلت</option>
                <option value="improved">تحسن</option>
                <option value="neutral">محاولة فقط</option>
            </select>
        </label>

        <label>
            سبب الفشل

            <textarea
                class="log-failure"
                placeholder="اختياري"
            >${escapeHTML(log.failureReason || "")}</textarea>
        </label>


        <button class="save-log">
            حفظ
        </button>

        <span class="save-status"></span>
    `;


    const note =
        article.querySelector(
            ".log-note"
        );

    const failure =
        article.querySelector(
            ".log-failure"
        );

    const result =
        article.querySelector(
            ".log-result-select"
        );

    const saveButton =
        article.querySelector(
            ".save-log"
        );

    const status =
        article.querySelector(
            ".save-status"
        );


    result.value = log.result || "";

    saveButton.addEventListener(
        "click",
        async () => {

            log.note =
                note.value.trim();


            log.failureReason =
                failure.value.trim();


            log.result =
                result.value || null;


            await updateAttemptLog(log);


            status.textContent =
                "تم الحفظ ✓";


            setTimeout(() => {

                status.textContent = "";

            }, 2000);

        }
    );


    return article;
}



// تجهيز نافذة إنشاء محاولة
async function openNewAttemptDialog() {
    form.reset();

    document.getElementById("attempt-target").value = 100;

    const groupSelect = document.getElementById("attempt-group");
    const groups = await getAllGroups();

    groupSelect.innerHTML = '<option value="">غير مصنفة</option>';

    groups.forEach(group => {
        const option = document.createElement("option");
        option.value = group.id;
        option.textContent = group.name;
        groupSelect.appendChild(option);
    });

    document.getElementById("attempt-emoji").innerHTML = emojiOptions();
    dialog.showModal();
}


// إنشاء محاولة جديدة
newAttemptButton.addEventListener(
    "click",
    () => {

        openNewAttemptDialog();

    }
);



// إغلاق نافذة الإنشاء
cancelDialog.addEventListener(
    "click",
    () => {

        dialog.close();

    }
);



// إنشاء محاولة
form.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();


        const name =
            document.getElementById(
                "attempt-name"
            ).value.trim();


        const target =
            document.getElementById(
                "attempt-target"
            ).value;

        const groupId =
            document.getElementById("attempt-group").value || null;


        if (
            !name ||
            Number(target) < 1
        ) {
            return;
        }


        const emoji = document.getElementById("attempt-emoji").value;
        await createAttempt(name, target, groupId, emoji);


        dialog.close();


        await renderAttempts();

    }
);

// إنشاء مجموعة
newGroupButton.addEventListener("click", () => {
    newGroupForm.reset();
    document.getElementById("group-emoji").innerHTML = emojiOptions("📁");
    newGroupDialog.showModal();
});

cancelGroupDialog.addEventListener("click", () => {
    newGroupDialog.close();
});

newGroupForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("group-name").value.trim();
    if (!name) return;

    const group = await createGroup(name);
    await setGroupIcon(group.id, document.getElementById("group-emoji").value || "📁");
    newGroupDialog.close();
    await renderAttempts();
});


// الفلتر الحالي للأرشيف
let currentArchiveFilter = "all";


// فتح الأرشيف
async function openArchive() {

    homePage.hidden = true;
    attemptPage.hidden = true;
    archivePage.hidden = false;

    await renderArchive();
}


// عرض الأرشيف
async function renderArchive() {

    const attempts =
        await getAllAttempts();

    const archivedAttempts =
        attempts.filter(attempt => {

            if (
                attempt.status !== "success" &&
                attempt.status !== "abandoned"
            ) {
                return false;
            }

            if (
                currentArchiveFilter === "all"
            ) {
                return true;
            }

            return (
                attempt.status ===
                currentArchiveFilter
            );
        });


    archiveList.innerHTML = "";


    if (archivedAttempts.length === 0) {

        archiveList.innerHTML = `
            <div class="empty">
                <p>لا توجد محاولات مؤرشفة.</p>
            </div>
        `;

        return;
    }


    // الأحدث أولًا
    archivedAttempts.sort(
        (a, b) => {

            const dateA =
                new Date(
                    a.completedAt || a.createdAt
                );

            const dateB =
                new Date(
                    b.completedAt || b.createdAt
                );

            return dateB - dateA;
        }
    );


    archivedAttempts.forEach(attempt => {

        const card =
            createArchiveCard(attempt);

        archiveList.appendChild(card);

    });
}



// إنشاء بطاقة أرشيف
function createArchiveCard(attempt) {

    const card =
        document.createElement("article");

    card.className =
        "archive-card";


    const isSuccess =
        attempt.status === "success";


    const statusText =
        isSuccess
            ? "نجحت"
            : "استسلمت";


    const statusIcon =
        isSuccess
            ? "🎉"
            : "🏳️";


    const completedDate =
        attempt.completedAt
            ? new Date(
                attempt.completedAt
            ).toLocaleString(
                "ar-SA",
                {
                    dateStyle: "medium",
                    timeStyle: "short"
                }
            )
            : "";


    card.innerHTML = `

        <div class="archive-card-main">

            <h3>
                ${attemptTitle(attempt)}
            </h3>

            <p class="archive-status">
                ${statusIcon}
                ${statusText}
            </p>

        </div>


        <div class="archive-progress">

            <strong>
                ${attempt.current}
                /
                ${attempt.target}
            </strong>

            <span>
                انتهت في ${completedDate}
            </span>

        </div>

    `;


    const view = document.createElement("button");
    view.type = "button";
    view.textContent = "عرض السجل";
    view.addEventListener("click", () => openArchivedAttempt(attempt.id));
    card.appendChild(view);
    return card;
}

// العودة للرئيسية
backButton.addEventListener(
    "click",
    async () => {
        if (archiveViewing) {
            archiveViewing = false;
            attemptPage.hidden = true;
            archivePage.hidden = false;
            await renderArchive();
        } else if (currentGroupId) {
            attemptPage.hidden = true;
            groupPage.hidden = false;
            await renderGroupPage();
        } else {
            goHome();
        }
    }
);



function goHome() {

    currentAttemptId = null;
    currentGroupId = null;

    attemptPage.hidden = true;
    groupPage.hidden = true;

    homePage.hidden = false;

    renderAttempts();

}



// حماية النصوص التي يدخلها المستخدم
function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent =
        text;


    return div.innerHTML;

}

// فتح الأرشيف
archiveButton.addEventListener(
    "click",
    () => {
        openArchive();
    }
);


// العودة من الأرشيف
archiveBackButton.addEventListener(
    "click",
    () => {
        archivePage.hidden = true;
        homePage.hidden = false;

        renderAttempts();
    }
);


// فلاتر الأرشيف
archiveFilters.forEach(button => {

    button.addEventListener(
        "click",
        async () => {

            archiveFilters.forEach(
                filter => {
                    filter.classList.remove(
                        "active"
                    );
                }
            );


            button.classList.add("active");


            currentArchiveFilter =
                button.dataset.filter;


            await renderArchive();
        }
    );

});

init();
let archiveViewing = false;

async function openArchivedAttempt(id) {
    const attempt = await getAttempt(id);
    if (!attempt || !["success", "abandoned"].includes(attempt.status)) return;
    const logs = await getAttemptLogs(id);
    archiveViewing = true;
    currentAttemptId = id;
    archivePage.hidden = true;
    homePage.hidden = true;
    groupPage.hidden = true;
    attemptPage.hidden = false;
    attemptDetails.innerHTML = `<div class="attempt-header"><h2>${attemptTitle(attempt)}</h2>
        <p>عرض السجل فقط — ${attempt.status === "success" ? "نجحت" : "استسلمت"}</p>
        <p>${attempt.current} / ${attempt.target}</p></div>
        <section class="history-section"><h3>سجل المحاولات</h3><div class="attempt-history"></div></section>`;
    const history = attemptDetails.querySelector(".attempt-history");
    if (!logs.length) history.textContent = "لا يوجد سجل.";
    logs.forEach(log => {
        const details = document.createElement("details");
        details.className = "history-entry";
        const summary = document.createElement("summary");
        summary.textContent = `المحاولة #${log.attemptNumber}`;
        const body = document.createElement("div");
        body.className = "log-card";
        const results = {success:"نجحت", failure:"فشلت", improved:"تحسن", neutral:"محاولة فقط"};
        body.innerHTML = `<p>${new Date(log.createdAt).toLocaleString("ar-SA")}</p>
            <p>الملاحظة: ${escapeHTML(log.note || "—")}</p>
            <p>النتيجة: ${results[log.result] || "لم أحدد"}</p>
            <p>سبب الفشل: ${escapeHTML(log.failureReason || "—")}</p>`;
        details.append(summary, body);
        history.appendChild(details);
    });
}

async function addAttemptWithLimit(attempt) {
    if (!attempt || attempt.status !== "active") return;
    if (attempt.current < attempt.target) await incrementAttempt(attempt);
    if (attempt.current >= attempt.target) await showLimitDialog(attempt);
}

function showLimitDialog(attempt) {
    return new Promise(resolve => {
        const dialog = document.createElement("dialog");
        dialog.className = "limit-dialog";
        dialog.innerHTML = `<div class="limit-content">
            <h3>وصلتِ إلى العدد المحدد</h3>
            <p>سجلتِ ${attempt.current} من ${attempt.target} محاولة. هل نجحتِ أم تريدين التمديد؟</p>
            <div class="dialog-actions">
                <button type="button" data-choice="success">نجحت</button>
                <button type="button" data-choice="extend">أريد التمديد</button>
            </div></div>`;
        document.body.appendChild(dialog);
        dialog.addEventListener("close", () => { dialog.remove(); resolve(); }, {once:true});
        dialog.querySelector('[data-choice="success"]').addEventListener("click", async () => {
            attempt.status = "success";
            attempt.completedAt = new Date().toISOString();
            await updateAttempt(attempt);
            dialog.close();
        });
        dialog.querySelector('[data-choice="extend"]').addEventListener("click", async () => {
            const input = prompt("كم محاولة إضافية تريدين؟", "10");
            if (input === null) return;
            const extra = Number(input);
            if (!Number.isSafeInteger(extra) || extra < 1) {
                alert("أدخلي عددًا صحيحًا أكبر من صفر."); return;
            }
            attempt.target += extra;
            await updateAttempt(attempt);
            dialog.close();
        });
        dialog.showModal();
    });
}
