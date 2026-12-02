import { registerUserController, LoginUserController } from "../features/auth/controllers/auth.controller.js";
import { hideLoading } from "../shared/components/loading.js";

const registerForm = document.querySelector('.register-form');
const loginForm = document.querySelector('.login-form');
const inputs = document.querySelectorAll('input');
const emailLoginUser = document.querySelector('#email-login');
const passwordLoginUser = document.querySelector('#password-login');
const nameRegisterUser = document.querySelector('#name-register');
const emailRegisterUser = document.querySelector('#email-register');
const passwordRegisterUser = document.querySelector('#password-register');
const phoneRegisterUser = document.querySelector('#phone-register');
const btnLoginFormRegister = document.querySelector('.login-form__register');
const btnRegisterFormLogin = document.querySelector('.register-form__login');
const formTitle = document.querySelector('.signin-signup__title');


function showForms() {
    registerForm.classList.toggle('show');
    loginForm.classList.toggle('show');
    if (registerForm.classList.contains('show')) {
        formTitle.innerHTML = 'ثبت نام';
    } else if (loginForm.classList.contains('show')) {
        formTitle.innerHTML = 'ورود';
    }
}

function validationInputUserNew() {
    const name = nameRegisterUser.value.trim();
    const email = emailRegisterUser.value.trim();
    const password = passwordRegisterUser.value.trim();
    const phone = phoneRegisterUser.value.trim();

    if (name && email && password && phone) {
        getInputUserNew(name, email, password, phone);
        return true;
    } else {
        return false;
    }
}

function validationInputUser() {
    const email = emailLoginUser.value.trim();
    const password = passwordLoginUser.value.trim();

    if (email && password) {
        getInputUser(email, password);
        return true;
    } else {
        return false;
    }
}

function getInputUser() {
    const userData = {
        email: emailLoginUser.value.trim(),
        password: passwordLoginUser.value.trim(),
    }
    return userData;
}

function getInputUserNew() {

    const userData = {
        name: nameRegisterUser.value.trim(),
        email: emailRegisterUser.value.trim(),
        password: passwordRegisterUser.value.trim(),
        phone: phoneRegisterUser.value.trim(),
    };

    return userData;
}

async function setAccessToken(token, userId) {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('userId', userId);
}

async function handleRegister(e) {
    e.preventDefault();
    if (validationInputUserNew()) {

        const response = await registerUserController(getInputUserNew());

        console.log(response);

        if (response.success) {
            setEmptyInputs();
        }
        if (response.data.token) {
            setAccessToken(await response.data.token, await response.data.user.id);

            window.location.href = '/frontend/index.html';
        } else {
            console.log('auth field');
        }
    }
}

async function handleLogin(e) {
    e.preventDefault();
    if (validationInputUser()) {

        const response = await LoginUserController(getInputUser());

        if (response.success) {
            setEmptyInputs();
        }
        if (!response.ok) {
            console.log('auth field');
        }
        window.location.href = '/frontend/index.html';
        setAccessToken(await response.data.token, await response.data.user.id);
    }
}

function setEmptyInputs() {
    inputs.forEach(input => input.value = '');
}

window.addEventListener('DOMContentLoaded', hideLoading);
registerForm.addEventListener('submit', handleRegister);
loginForm.addEventListener('submit', handleLogin);
btnLoginFormRegister.addEventListener('click', showForms);
btnRegisterFormLogin.addEventListener('click', showForms);