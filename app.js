
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, deleteDoc, updateDoc } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBue5OR7z3_fsokSaCB15g4RIg9bhciJlQ",
  authDomain: "bilal-js-bde51.firebaseapp.com",
  projectId: "bilal-js-bde51",
  storageBucket: "bilal-js-bde51.firebasestorage.app",
  messagingSenderId: "824243541490",
  appId: "1:824243541490:web:55c4fad0cc13912b3f476b",
  measurementId: "G-8JCGDWWMDW"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let elBtn = document.querySelectorAll('#s-btn')[0];

if (elBtn) {
  elBtn.addEventListener('click', () => {

    let emailEl = document.querySelectorAll('#s-email')[0].value.trim();
    let passEl = document.querySelectorAll('#s-pass')[0].value.trim();

    createUserWithEmailAndPassword(auth, emailEl, passEl)
      .then((userCredential) => {
        const user = userCredential.user;
        console.log(user.email)
        window.location = './login.html'
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(errorCode, errorMessage)
      });

  });
};


let lbtnEl = document.querySelectorAll('#l-btn')[0];

if (lbtnEl) {
  lbtnEl.addEventListener('click', () => {

    let lemailEl = document.querySelectorAll('#l-email')[0].value.trim();
    let lpassEl = document.querySelectorAll('#l-pass')[0].value.trim();

    signInWithEmailAndPassword(auth, lemailEl, lpassEl)
      .then((userCredential) => {
        const user = userCredential.user;
        alert(`${user.email} login Successfully!`)

        const adminEmail = 'admin@gmail.com'
      
        if(user.email === adminEmail){
          window.location.href = './dashboard.html'
        }

        else{
          window.location.href = './user.html'
        }

      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(errorCode, errorMessage)
      });

  })
}


let logout = document.querySelector('#logout');
let logoutEl = document.querySelector('#logoutBtn');
if (logout) {
  logout.addEventListener('click', () => {
    signOut(auth);
    alert('logout');
    window.location.href = '/login.html';
  });
}

else if(logoutEl){
  logoutEl.addEventListener('click', () => {
    signOut(auth);
    alert('logout');
    window.location.href = '/login.html';
  });
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log('user logged in', user.uid);
  } else {
    console.log('User is signed out');
  }
});



let pBtn = document.getElementById('p-save');

if(pBtn){
pBtn.addEventListener('click', async () => {
  let nameEl = document.getElementById('p-name').value.trim();
  let desEl = document.getElementById('p-des').value.trim();
  let priceEl = document.getElementById('p-price').value.trim();
  let imgEl = document.getElementById('p-img').value.trim();

  try {
    const docRef = await addDoc(collection(db, "items"), {
      nameEl,
      desEl,
      priceEl,
      imgEl
    });
    console.log("Document written with ID: ", docRef.id);
    nameEl = '';
    desEl = '';
    priceEl = '';
    imgEl = '';

    readData()
    items()
  } catch (e) {
    console.error("Error adding document: ", e);
  }
})
}

let getcontainer = document.getElementById('productGrid');

let readData = async () => {
  getcontainer.innerHTML = '';

  const querySnapshot = await getDocs(collection(db, "items"));
  querySnapshot.forEach((doc) => {
    getcontainer.innerHTML += `  
<div class="glass p-4 shadow-lg">
  <img src="${doc.data().imgEl}" alt="Product" class="rounded-lg mb-3">
  <h3 class="text-lg font-semibold">${doc.data().nameEl}</h3>
  <p class="text-sm text-gray-300">${doc.data().desEl}</p>
  <p class="text-lg font-bold text-cyan-400 mt-1">$${doc.data().priceEl}</p>
  <div class="flex gap-2 mt-3">
    <button onclick = 'editItem("${doc.id}")' class="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg">
      Edit
    </button>
    <button onclick="delItem('${doc.id}')" class="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg">
      Delete
    </button>

  </div>
    `
  });
  readData()
}

async function delItem(e){
  getcontainer.innerHTML ='';
  await deleteDoc(doc(db, "items", e));
  readData()
}

window.delItem = delItem

async function editItem(e) {
  const cityRef = doc(db, 'items', e);

  await updateDoc(cityRef, {
     capital: deleteField()
  });
}


let mainEl = document.getElementById('main');

if(mainEl){
let items = async () => {
  mainEl.innerHTML = '';

  const querySnapshot = await getDocs(collection(db, "items"));
  querySnapshot.forEach((doc) => {
    mainEl.innerHTML += `  
<div class="glass p-4 shadow-lg">
  <img src="${doc.data().imgEl}" alt="Product" class="rounded-lg mb-3">
  <h3 class="text-lg font-semibold">${doc.data().nameEl}</h3>
  <p class="text-sm text-gray-300">${doc.data().desEl}</p>
  <p class="text-lg font-bold text-cyan-400 mt-1">$${doc.data().priceEl}</p>
  <div class="flex gap-2 mt-3">
    <button onclick = 'addtocart("${doc.id}")' 
    class="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg">
      Add to Cart
    </button>
  </div>
    `
  });
}
  items()
}

async function addToCart(product) {
  const user = auth.currentUser;
  if (!user) {
    alert("Please login to add items to cart.");
    return;
  }

  try {
    // Firestore: users/{uid}/cart
    const cartRef = collection(db, "users", user.uid, "cart");

    await addDoc(cartRef, product);

    alert(`${product.nameEl} added to cart!`);
  } catch (err) {
    console.error("Error adding to cart:", err);
    alert("Failed to add to cart.");
  }
}


async function loadCart() {
  const user = auth.currentUser;
  if (!user) return;

  const cartRef = collection(db, "users", user.uid, "cart");
  const querySnapshot = await getDocs(cartRef);

  let cartItemsEl = document.getElementById('cartItems');
  cartItemsEl.innerHTML = '';

  if (querySnapshot.empty) {
    cartItemsEl.innerHTML = '<p class="text-gray-500">Your cart is empty.</p>';
    return;
  }

  querySnapshot.forEach((doc) => {
    const data = doc.data();
    cartItemsEl.innerHTML += `
      <div class="flex justify-between items-center border-b pb-2 mb-2">
        <span>${data.nameEl}</span>
        <span class="font-bold text-blue-500">$${data.priceEl}</span>
      </div>
    `;
  });
}