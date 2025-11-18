// Firebase Configuration
// Replace these with your actual Firebase project credentials

const firebaseConfig = {
    apiKey: "AIzaSyCphVrOX2vI8BRVynDC_-hHNcIlL3LPerE",
    authDomain: "operation-urban-nexus.firebaseapp.com",
    projectId: "operation-urban-nexus",
    storageBucket: "operation-urban-nexus.firebasestorage.app",
    messagingSenderId: "985986223573",
    appId: "1:985986223573:web:93a8dd861c6385ea24015c",
    databaseURL: "https://operation-urban-nexus-default-rtdb.europe-west1.firebasedatabase.app"
};

// Initialize Firebase
let app, database;

try {
    // Check if Firebase is loaded
    if (typeof firebase !== 'undefined') {
        app = firebase.initializeApp(firebaseConfig);
        database = firebase.database();
        console.log('Firebase initialized successfully');
    } else {
        console.error('Firebase SDK not loaded. Please check your internet connection.');
    }
} catch (error) {
    console.error('Error initializing Firebase:', error);
}

// Export database reference for use in other files
window.db = database;
