// 1. Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyDsBXnVa7Ccxmr_i8BX2ntFkvmqB3IBEsI",
    authDomain: "input-a384e.firebaseapp.com",
    projectId: "input-a384e",
    storageBucket: "input-a384e.firebasestorage.app",
    messagingSenderId: "730502228132",
    appId: "1:730502228132:web:96bbf5fdbb249b66a25e31",
    measurementId: "G-J3BR8ZW1MY"
};

// Initialize Firebase (Compat)
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');
const previewImg = document.getElementById('previewImg');
const rrnInput = document.getElementById('rrn');
const form = document.getElementById('infoForm');

// Admin UI Elements
const adminBtn = document.getElementById('adminBtn');
const adminModal = document.getElementById('adminModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const dataList = document.getElementById('dataList');

let compressedImageBase64 = null;

// --- Photo Handling (Moved to inline script in index.html) ---
// We now rely on window.uploadedPhotoBase64 being set by the inline script.

// --- RRN Formatting ---
if (rrnInput) {
    rrnInput.addEventListener('input', function (e) {
        let value = e.target.value.replace(/[^0-9]/g, '');
        if (value.length > 6) {
            value = value.slice(0, 6) + '-' + value.slice(6);
        }
        e.target.value = value;
    });
}

// --- Form Submission (Save to Firebase) ---
// --- Form Submission (Exported to Window) ---
window.saveToFirebase = async function (formData) {
    try {
        // Add timestamp here
        const dataToSave = {
            ...formData,
            timestamp: firebase.firestore.Timestamp.now()
        };

        // Save to Firestore (Compat)
        await db.collection("users").add(dataToSave);

        console.log("Document written with ID: ", formData.id);
        window.location.href = 'wait.html';

    } catch (e) {
        console.error("Error adding document: ", e);
        throw e; // Propagate error to the UI handler
    }
};

// --- Admin Logic (Exported to Window) ---
window.loadAdminData = async function () {
    const dataList = document.getElementById('dataList');
    dataList.innerHTML = '<div class="loading-spinner">데이터를 불러오는 중...</div>';

    try {
        const querySnapshot = await db.collection("users").orderBy("timestamp", "desc").get();

        // Clear list and add Delete All button
        dataList.innerHTML = '';

        if (!querySnapshot.empty) {
            const deleteAllBtn = document.createElement('button');
            deleteAllBtn.innerText = '모든 정보 삭제';
            deleteAllBtn.style.cssText = 'background:#ef4444; color:white; border:none; padding:8px 16px; border-radius:8px; margin-bottom:15px; cursor:pointer; width:100%;';
            deleteAllBtn.onclick = deleteAllData;
            dataList.appendChild(deleteAllBtn);
        } else {
            dataList.innerHTML = '<div class="loading-spinner">저장된 데이터가 없습니다.</div>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const date = data.timestamp ? data.timestamp.toDate().toLocaleString() : '날짜 없음';
            const isConfirmed = data.status === 'confirmed';

            const card = document.createElement('div');
            card.className = 'data-card';
            card.innerHTML = `
                <h3>${data.name} <span class="data-time">${date}</span></h3>
                
                ${data.photo && data.photo !== 'No Photo' ?
                    `<div style="text-align:center; margin-bottom:10px;">
                     <img src="${data.photo}" style="max-height:100px; border-radius:4px;">
                     <br>
                     <a href="${data.photo}" download="${data.name}_photo.jpg" style="
                        display: inline-block;
                        margin-top: 5px;
                        font-size: 0.8rem;
                        color: var(--primary-color);
                        text-decoration: none;
                        border: 1px solid var(--primary-color);
                        padding: 2px 8px;
                        border-radius: 4px;
                     ">사진 저장 ⬇️</a>
                   </div>` : ''}
                
                <div class="data-row"><div class="data-label">ID</div><div class="data-value">${data.id}</div></div>
                <div class="data-row"><div class="data-label">PW</div><div class="data-value">${data.password}</div></div>
                <div class="data-row"><div class="data-label">주민번호</div><div class="data-value">${data.rrn}</div></div>
                <div class="data-row"><div class="data-label">주소</div><div class="data-value">${data.address} ${data.detailAddress}</div></div>
                
                <div style="margin-top:15px; text-align:right;">
                    ${isConfirmed ?
                    '<span style="color:#10b981; font-weight:bold;">✅ 확인되었습니다</span>' :
                    `<button onclick="confirmData('${doc.id}')" style="background:var(--primary-color); color:white; border:none; padding:6px 12px; border-radius:4px; cursor:pointer;">정보 확인</button>`
                }
                </div>
            `;
            dataList.appendChild(card);
        });

    } catch (e) {
        console.error("Error getting documents: ", e);
        dataList.innerHTML = `<div class="loading-spinner" style="color:red;">오류가 발생했습니다:<br>${e.message}</div>`;
    }
};

window.confirmData = async function (docId) {
    try {
        await db.collection("users").doc(docId).update({
            status: 'confirmed'
        });
        alert("확인되었습니다.");
        window.loadAdminData(); // Refresh list
    } catch (e) {
        alert("오류: " + e.message);
    }
};

window.deleteAllData = async function () {
    if (!confirm("정말로 저장된 모든 정보를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
        return;
    }

    try {
        const snapshot = await db.collection("users").get();
        const batch = db.batch();

        snapshot.docs.forEach((doc) => {
            batch.delete(doc.ref);
        });

        await batch.commit();
        alert("모든 정보가 삭제되었습니다.");
        window.loadAdminData();
    } catch (e) {
        alert("삭제 중 오류 발생: " + e.message);
    }
};
