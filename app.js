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
                <h4>${escapeHTML(group.name)}</h4>
                <p>${count} ${count === 1 ? "محاولة" : "محاولات"}</p>
                <button class="group-open-button" type="button">فتح المجموعة</button>
                <div class="group-actions">
                    <button class="group-rename-button" type="button">إعادة تسمية</button>
                    <button class="group-delete-button" type="button">حذف المجموعة</button>
                </div>
            `;

            card.querySelector(".group-open-button").addEventListener(
                "click",
                () => openGroup(group.id)
            );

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
                await incrementAttempt(freshAttempt);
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
                await incrementAttempt(freshAttempt);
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

            <div class="attempt-group-transfer">
                <label for="edit-attempt-emoji">إيموجي المحاولة</label>
                <select id="edit-attempt-emoji">${emojiOptions(attempt.emoji || "")}</select>
                <button id="save-attempt-emoji" type="button">حفظ الإيموجي</button>
            </div>

            <div class="attempt-group-transfer">
                <label for="attempt-current-group">المجموعة</label>
                <select id="attempt-current-group">
                    <option value="">غير مصنفة</option>
                    ${groupOptions}
                </select>
                <button id="move-attempt-button" type="button">نقل المحاولة</button>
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

        <button
            id="extend-button"
            data-action="extend"
        >
            ➕ أريد التمديد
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


            history.appendChild(item);

        });

    }


    document.getElementById("save-attempt-emoji").addEventListener("click", async () => {
        const freshAttempt = await getAttempt(currentAttemptId);
        freshAttempt.emoji = document.getElementById("edit-attempt-emoji").value;
        await updateAttempt(freshAttempt);
        await renderAttemptPage();
    });

    document
        .getElementById("move-attempt-button")
        .addEventListener("click", async () => {
            const selectedGroupId =
                document.getElementById("attempt-current-group").value || null;

            const freshAttempt = await getAttempt(currentAttemptId);

            if (freshAttempt.groupId === selectedGroupId) {
                alert("المحاولة موجودة بالفعل في هذه المجموعة.");
                return;
            }

            freshAttempt.groupId = selectedGroupId;
            await updateAttempt(freshAttempt);

            if (selectedGroupId) {
                await openGroup(selectedGroupId);
            } else {
                goHome();
            }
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


                await incrementAttempt(
                    freshAttempt
                );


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


// التمديد
document
    .getElementById("extend-button")
    .addEventListener(
        "click",
        async () => {

            const freshAttempt =
                await getAttempt(
                    currentAttemptId
                );

            const additional =
                prompt(
                    `كم محاولة إضافية تريدين؟\n\nالعدد الحالي: ${freshAttempt.target}`,
                    "100"
                );

            if (additional === null) {
                return;
            }

            const extra =
                Number(additional);

            if (
                !Number.isInteger(extra) ||
                extra < 1
            ) {

                alert(
                    "أدخلي عددًا صحيحًا أكبر من صفر."
                );

                return;
            }

            freshAttempt.target += extra;

            await updateAttempt(
                freshAttempt
            );

            await renderAttemptPage();

        }
    );

}



// إنشاء عنصر سجل محاولة
function createLogElement(log) {

    const article =
        document.createElement("article");


    article.className =
        "log-card";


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


        <div class="log-result">
            ${resultText}
        </div>


        <label>
            الملاحظة

            <textarea
                class="log-note"
                placeholder="ماذا حدث في هذه المحاولة؟"
            >${escapeHTML(log.note || "")}</textarea>
        </label>


        <label>
            سبب الفشل

            <textarea
                class="log-failure"
                placeholder="اختياري"
            >${escapeHTML(log.failureReason || "")}</textarea>
        </label>


        <label>
            النتيجة

            <select class="log-result-select">

                <option
                    value=""
                    ${log.result === null ? "selected" : ""}
                >
                    لم أحدد
                </option>

                <option
                    value="success"
                    ${log.result === "success" ? "selected" : ""}
                >
                    نجحت
                </option>

                <option
                    value="failure"
                    ${log.result === "failure" ? "selected" : ""}
                >
                    فشلت
                </option>

                <option
                    value="improved"
                    ${log.result === "improved" ? "selected" : ""}
                >
                    تحسن
                </option>

                <option
                    value="neutral"
                    ${log.result === "neutral" ? "selected" : ""}
                >
                    محاولة فقط
                </option>

            </select>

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
    newGroupDialog.showModal();
});

cancelGroupDialog.addEventListener("click", () => {
    newGroupDialog.close();
});

newGroupForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("group-name").value.trim();
    if (!name) return;

    await createGroup(name);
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


    return card;
}

// العودة للرئيسية
backButton.addEventListener(
    "click",
    async () => {
        if (currentGroupId) {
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