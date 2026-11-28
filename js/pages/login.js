import AuthService from '../services/AuthService.js';

document.addEventListener('DOMContentLoaded', () => {

    if (AuthService.isAuthenticated()) {
        window.location.href = 'catalogo.html';
        return;
    }

    const loginForm = document.getElementById('login-form');
    const errorLogin = document.getElementById('error-login');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const correo = document.getElementById('correo').value.trim();
        const contrasenia = document.getElementById('pass').value;

        errorLogin.classList.add('oculto');
        
        try {
            await AuthService.login(correo, contrasenia);
            window.location.href = 'catalogo.html';

        } catch (error) {
            errorLogin.textContent = error.message;
            errorLogin.classList.remove('oculto');
        }
    });
});