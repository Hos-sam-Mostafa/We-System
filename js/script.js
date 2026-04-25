const floorData = [
    { name: "الدور الأرضي", rooms: ["غرفة الكنترول", "غرفة الطبيب", "معمل كمبيوتر 1", "معمل كمبيوتر 2", "غرفة أخصائي نفسي", "غرفة المعلمين"] },
    { name: "الدور الأول", rooms: ["معمل فيزياء", "معمل لغات", "ورشة الكهرباء", "فصل 1", "غرفة أنشطة"] },
    { name: "الدور الثاني", rooms: ["فصل 1", "فصل 2", "فصل 3", "فصل 4", "فصل 5", "فصل 6"] }
];

let currentIdx = 0;
let masters = { power: true, door: false, win: false };

function updateClock() {
    const now = new Date();
    document.getElementById('live-time').innerText = now.toLocaleTimeString('ar-EG');
    document.getElementById('live-date').innerText = now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
}
setInterval(updateClock, 1000); updateClock();

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    document.getElementById('theme-btn').innerText = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
}

function switchFloor(idx) {
    currentIdx = idx;
    document.querySelectorAll('.floor-card').forEach((c, i) => c.classList.toggle('active', i === idx));
    document.getElementById('floor-title').innerText = floorData[idx].name;
    renderRooms();
}

function renderRooms() {
    const container = document.getElementById('rooms-container');
    container.innerHTML = '';
    floorData[currentIdx].rooms.forEach((room, i) => {
        const card = document.createElement('div');
        card.className = 'class-card animate-card';
        card.style.animationDelay = `${i * 0.05}s`;
        card.innerHTML = `
                    <div style="font-weight: 700; margin-bottom: 20px; display:flex; justify-content:space-between; align-items:center;">
                        <span>📍 ${room}</span>
                        <span style="color:var(--success); font-size:10px;">ONLINE</span>
                    </div>
                    <div class="status-row"><span>الباب</span><span class="pill pill-off" id="door-s-${i}">مغلق</span></div>
                    <div class="status-row"><span>الشباك</span><span class="pill pill-off" id="win-s-${i}">مغلق</span></div>
                    <div class="status-row"><span>الكهرباء</span><span class="pill pill-on" id="power-s-${i}">شغالة</span></div>
                    <div class="control-group">
                        <button class="action-btn" onclick="toggleItem(this, 'door', ${i})">🚪<br>الباب</button>
                        <button class="action-btn" onclick="toggleItem(this, 'win', ${i})"><svg class="icon-svg" viewBox="0 0 24 24"><path d="M19,3H5C3.89,3 3,3.9 3,5V19C3,20.1 3.89,21 5,21H19C20.11,21 21,20.1 21,19V5C21,3.9 20.11,3 19,3M19,11H13V5H19V11M11,5V11H5V5H11M5,13H11V19H5V13M13,19V13H19V19H13Z"/></svg><br>الشباك</button>
                        <button class="action-btn active" onclick="toggleItem(this, 'power', ${i})">💡<br>الكهرباء</button>
                    </div>
                `;
        container.appendChild(card);
    });
}

function toggleItem(btn, type, id) {
    const isActive = btn.classList.toggle('active');
    const status = document.getElementById(`${type}-s-${id}`);
    if (type === 'power') {
        status.innerText = isActive ? 'شغالة' : 'مطفية';
    } else {
        status.innerText = isActive ? 'مفتوح' : 'مغلق';
    }
    status.className = `pill ${isActive ? 'pill-on' : 'pill-off'}`;
}

function globalToggle(type) {
    masters[type] = !masters[type];
    const btn = document.getElementById(`m-${type}`);
    const label = document.getElementById(`m-${type}-label`);

    // UI Update for Master Button
    btn.classList.toggle(`active-${type}`, masters[type]);
    if (type === 'power') label.innerText = masters[type] ? "إطفاء كهرباء الدور" : "تشغيل كهرباء الدور";
    if (type === 'door') label.innerText = masters[type] ? "غلق جميع الأبواب" : "فتح جميع الأبواب";
    if (type === 'win') label.innerText = masters[type] ? "غلق جميع الشبابيك" : "فتح جميع الشبابيك";

    // Update all cards in current floor
    const roomCards = document.querySelectorAll('.class-card');
    roomCards.forEach((card, i) => {
        const btnIdx = (type === 'door') ? 0 : (type === 'win') ? 1 : 2;
        const actionBtn = card.querySelectorAll('.action-btn')[btnIdx];
        if (actionBtn.classList.contains('active') !== masters[type]) {
            toggleItem(actionBtn, type, i);

        }
    });
}
function globalToggle(type) {
    // 1. الحصول على جميع كروت الغرف المتاحة حالياً في الدور
    const roomCards = document.querySelectorAll('.class-card');
    if (roomCards.length === 0) return;

    // 2. تحديد كشاف (Index) الزرار المطلوب بناءً على النوع
    // الأبواب index 0 | الشبابيك index 1 | الكهرباء index 2
    const btnIdx = (type === 'door') ? 0 : (type === 'win') ? 1 : 2;

    // 3. تحويل الأزرار لمصفوفة عشان نقدر نفحص حالتها
    const buttons = Array.from(roomCards).map(card => card.querySelectorAll('.action-btn')[btnIdx]);

    /* 4. المنطق الذكي (The Intelligent Check):
       - بنشوف هل فيه "على الأقل" غرفة واحدة حالتها (Inactive)؟ 
       - لو فيه، يبقى الهدف (targetState) هو "التشغيل/الفتح للكل".
       - لو الكل أصلاً (Active)، يبقى الهدف هو "الإغلاق للكل".
    */
    const hasInactive = buttons.some(btn => !btn.classList.contains('active'));
    const targetState = hasInactive; // إذا وجدنا أي شيء مغلق، الهدف هو الفتح (True)

    // 5. تنفيذ العملية على كل الأزرار بناءً على الحالة المستهدفة
    buttons.forEach((btn, i) => {
        const isCurrentActive = btn.classList.contains('active');
        // نغير الحالة فقط لو الزرار مش على الحالة المستهدفة
        if (isCurrentActive !== targetState) {
            toggleItem(btn, type, i);
        }
    });

    // 6. تحديث شكل ونص زرار التحكم الرئيسي (Master Button UI)
    updateMasterUI(type, targetState);
}

// دالة مساعدة لتحديث نصوص وألوان أزرار التحكم الكبيرة
function updateMasterUI(type, newState) {
    const masterBtn = document.getElementById(`m-${type}`);
    const label = document.getElementById(`m-${type}-label`);

    // إضافة/إزالة كلاس اللون النشط
    masterBtn.classList.toggle(`active-${type}`, newState);

    // تحديث النص ليظهر "الوظيفة التالية" للمستخدم
    if (type === 'power') {
        label.innerText = newState ? "إطفاء كهرباء الدور بالكامل" : "تشغيل كهرباء الدور بالكامل";
    } else if (type === 'door') {
        label.innerText = newState ? "غلق جميع أبواب الدور" : "فتح جميع أبواب الدور";
    } else if (type === 'win') {
        label.innerText = newState ? "غلق جميع شبابيك الدور" : "فتح جميع شبابيك الدور";
    }
    function globalToggle(type) {
        const roomCards = document.querySelectorAll('.class-card');
        const btnIdx = (type === 'door') ? 0 : (type === 'win') ? 1 : 2;
        const buttons = Array.from(roomCards).map(card => card.querySelectorAll('.action-btn')[btnIdx]);

        // هل فيه أي حاجة مطفية؟ لو أيوه، يبقى هدفنا نشغل الكل
        const hasInactive = buttons.some(btn => !btn.classList.contains('active'));
        const targetState = hasInactive;

        buttons.forEach((btn, i) => {
            if (btn.classList.contains('active') !== targetState) {
                toggleItem(btn, type, i);
            }
        });

        // تحديث زر الماستر
        const masterBtn = document.getElementById(`m-${type}`);
        masterBtn.classList.toggle(`active-${type}`, targetState);
    }
}
window.onload = () => renderRooms();