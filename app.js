import { connectedDb } from './firebase.js';
import { addDoc } from 'https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js';

const form = document.querySelector('form');
const name = document.querySelector('#name');
const cost = document.querySelector('#cost');
const error = document.querySelector('#error');

form.addEventListener('submit', async (e) => {
	e.preventDefault();
	if (name.value && cost.value) {
		const item = {
			name: name.value,
			cost: parseInt(cost.value),
		};

		await addDoc(connectedDb, item).then(() => {
			error.textContent = '';
			name.value = '';
			cost.value = '';
		});
	} else {
		error.textContent = 'Please enter values before submitting';
	}
});
