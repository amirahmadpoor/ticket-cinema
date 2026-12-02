import { BASE_URL } from "../../../config/api.js";
export async function checkAuth() {
    const token = localStorage.getItem('accessToken');


    if (!token) {
        window.location.href = '/frontend/pages/signin-signup.html';
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Unauthorized');
        }

        const data = await response.json();
        console.log(data.data);
    } catch (err) {
        localStorage.removeItem('accessToken');
        window.location.href = '/frontend/index.html';
    }
}