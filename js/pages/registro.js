import AuthService from '../services/AuthService.js';

document.addEventListener('DOMContentLoaded', () => {

    if (AuthService.isAuthenticated()) {
        window.location.href = 'catalogo.html';
        return;
    }
    const registroForm = document.getElementById('registro-form');
    const errorRegistro = document.getElementById('error-registro');
    registroForm.addEventListener('submit', async (e) => {

        e.preventDefault();
        const nombre = document.getElementById('nombre').value.trim();
        const correo = document.getElementById('correo').value.trim();
        const contrasenia = document.getElementById('pass').value;
        const telefono = document.getElementById('tel').value.trim();
        errorRegistro.classList.add('oculto');
        try {
            await AuthService.registrar(nombre,correo,contrasenia,telefono);
            window.location.href = 'catalogo.html';

        } catch (error) {
            errorRegistro.textContent = error.message;
            errorRegistro.classList.remove('oculto');
        }
    });
});