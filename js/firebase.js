import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBy00enQnSatLMAKhCQHOAaj1Y8CNq7Chg",
    authDomain: "velore-142dd.firebaseapp.com",
    projectId: "velore-142dd",
    storageBucket: "velore-142dd.firebasestorage.app",
    messagingSenderId: "332935220819",
    appId: "1:332935220819:web:95e0c135dd19025fabc0a6"
};

const firebaseApp = initializeApp(firebaseConfig);

export const db = getFirestore(firebaseApp);