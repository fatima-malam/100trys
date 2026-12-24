const DB_NAME = "AlMiAhDB";
const DB_VERSION = 1;

let db;


// فتح قاعدة البيانات
function openDatabase() {

    return new Promise((resolve, reject) => {

        const request =
            indexedDB.open(DB_NAME, DB_VERSION);


        request.onerror = () => {
            reject(request.error);
        };


        request.onsuccess = () => {

            db = request.result;

            resolve(db);
        };


        request.onupgradeneeded = (event) => {

            const database =
                event.target.result;


            // المحاولات
            if (!database.objectStoreNames.contains("attempts")) {

                const attempts =
                    database.createObjectStore(
                        "attempts",
                        { keyPath: "id" }
                    );


                attempts.createIndex(
                    "status",
                    "status",
                    { unique: false }
                );


                attempts.createIndex(
                    "groupId",
                    "groupId",
                    { unique: false }
                );
            }


            // سجل المحاولات
            if (!database.objectStoreNames.contains("attemptLogs")) {

                const logs =
                    database.createObjectStore(
                        "attemptLogs",
                        { keyPath: "id" }
                    );


                logs.createIndex(
                    "attemptId",
                    "attemptId",
                    { unique: false }
                );


                logs.createIndex(
                    "createdAt",
                    "createdAt",
                    { unique: false }
                );
            }


            // المجموعات
            if (!database.objectStoreNames.contains("groups")) {

                database.createObjectStore(
                    "groups",
                    { keyPath: "id" }
                );
            }
        };
    });
}



// إنشاء ID
function generateId() {

    return crypto.randomUUID();

}



// إنشاء محاولة جديدة
function createAttempt(name, target, groupId = null, emoji = "") {

    return new Promise((resolve, reject) => {

        const attempt = {

            id: generateId(),

            name: name,

            target: Number(target),

            current: 0,

            status: "active",

            groupId: groupId,

            emoji: emoji,

            createdAt:
                new Date().toISOString(),

            completedAt: null
        };


        const transaction =
            db.transaction(
                "attempts",
                "readwrite"
            );


        const store =
            transaction.objectStore(
                "attempts"
            );


        const request =
            store.add(attempt);


        request.onsuccess = () => {
            resolve(attempt);
        };


        request.onerror = () => {
            reject(request.error);
        };

    });

}



// جلب كل المحاولات
function getAllAttempts() {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(
                "attempts",
                "readonly"
            );


        const store =
            transaction.objectStore(
                "attempts"
            );


        const request =
            store.getAll();


        request.onsuccess = () => {

            resolve(request.result);

        };


        request.onerror = () => {

            reject(request.error);

        };

    });

}



// جلب محاولة واحدة
function getAttempt(id) {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(
                "attempts",
                "readonly"
            );


        const store =
            transaction.objectStore(
                "attempts"
            );


        const request =
            store.get(id);


        request.onsuccess = () => {

            resolve(request.result);

        };


        request.onerror = () => {

            reject(request.error);

        };

    });

}



// زيادة عداد المحاولة وإنشاء سجل جديد
function incrementAttempt(attempt) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(["attempts", "attemptLogs"], "readwrite");
        const store = transaction.objectStore("attempts");
        const logs = transaction.objectStore("attemptLogs");
        let log = null;
        const request = store.get(attempt.id);
        request.onsuccess = () => {
            const fresh = request.result;
            if (!fresh || fresh.status !== "active" || fresh.current >= fresh.target) return;
            fresh.current += 1;
            attempt.current = fresh.current;
            attempt.target = fresh.target;
            store.put(fresh);
            log = { id: generateId(), attemptId: fresh.id, attemptNumber: fresh.current,
                createdAt: new Date().toISOString(), result: null, note: "", failureReason: "" };
            logs.add(log);
        };
        transaction.oncomplete = () => resolve(log);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

// جلب سجل محاولة معينة
function getAttemptLogs(attemptId) {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(
                "attemptLogs",
                "readonly"
            );


        const store =
            transaction.objectStore(
                "attemptLogs"
            );


        const index =
            store.index("attemptId");


        const request =
            index.getAll(attemptId);


        request.onsuccess = () => {

            const logs =
                request.result.sort(
                    (a, b) =>
                        b.attemptNumber -
                        a.attemptNumber
                );


            resolve(logs);

        };


        request.onerror = () => {

            reject(request.error);

        };

    });

}



// تحديث سجل محاولة
function updateAttemptLog(log) {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(
                "attemptLogs",
                "readwrite"
            );


        const store =
            transaction.objectStore(
                "attemptLogs"
            );


        const request =
            store.put(log);


        request.onsuccess = () => {

            resolve(log);

        };


        request.onerror = () => {

            reject(request.error);

        };

    });

}

// تحديث حالة المحاولة
function updateAttempt(attempt) {

    return new Promise((resolve, reject) => {

        const transaction =
            db.transaction(
                "attempts",
                "readwrite"
            );

        const store =
            transaction.objectStore("attempts");

        const request =
            store.put(attempt);

        request.onsuccess = () => {
            resolve(attempt);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

// إنشاء مجموعة جديدة
function createGroup(name) {
    return new Promise((resolve, reject) => {
        const group = {
            id: generateId(),
            name: name.trim(),
            createdAt: new Date().toISOString()
        };

        const transaction = db.transaction("groups", "readwrite");
        const request = transaction.objectStore("groups").add(group);

        request.onsuccess = () => resolve(group);
        request.onerror = () => reject(request.error);
    });
}


// جلب كل المجموعات
function getAllGroups() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction("groups", "readonly");
        const request = transaction.objectStore("groups").getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}



// جلب مجموعة واحدة
function getGroup(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction("groups", "readonly");
        const request = transaction.objectStore("groups").get(id);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}


// إعادة تسمية مجموعة
function renameGroup(groupId, name) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction("groups", "readwrite");
        const store = transaction.objectStore("groups");
        let updatedGroup = null;

        const request = store.get(groupId);

        request.onsuccess = () => {
            if (!request.result) return;

            updatedGroup = {
                ...request.result,
                name: name.trim()
            };

            store.put(updatedGroup);
        };

        transaction.oncomplete = () => resolve(updatedGroup);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}


// حذف مجموعة ونقل محاولاتها إلى غير مصنفة
function deleteGroup(groupId) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(
            ["groups", "attempts"],
            "readwrite"
        );

        const groupsStore = transaction.objectStore("groups");
        const attemptsStore = transaction.objectStore("attempts");

        groupsStore.delete(groupId);

        const request = attemptsStore.openCursor();

        request.onsuccess = () => {
            const cursor = request.result;
            if (!cursor) return;

            const attempt = cursor.value;

            if (attempt.groupId === groupId) {
                attempt.groupId = null;
                cursor.update(attempt);
            }

            cursor.continue();
        };

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

function setGroupIcon(id, emoji) {
    return new Promise((resolve, reject) => {
        const tx = db.transaction("groups", "readwrite");
        const store = tx.objectStore("groups");
        const req = store.get(id);
        req.onsuccess = () => {
            if (req.result) store.put({...req.result, emoji});
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
    });
}
