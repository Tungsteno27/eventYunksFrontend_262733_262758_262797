const BASE_URL = 'http://localhost:8080/api';

class AuthService {
    static async login(correo, contrasenia) {
        const response = await fetch(`${BASE_URL}/sesiones`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ correo, contrasenia })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error ||Object.values(data).join(', ') ||'Error al iniciar sesión');
        }
        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
        return data.usuario;
    }
    static async registrar(nombre, correo, contrasenia, telefono) {
        const response = await fetch(`${BASE_URL}/asistentes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre,
                correo,
                contrasenia,
                telefono
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error ||
                Object.values(data).join(', ') ||
                'Error al registrar la cuenta'
            );
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('usuario', JSON.stringify(data.usuario));

        return data.usuario;
    }

    static logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
    }

    static isAuthenticated() {
        return !!localStorage.getItem('token');
    }

    static getToken() {
        return localStorage.getItem('token');
    }

    static getUser() {
        const usuario = localStorage.getItem('usuario');
        return usuario ? JSON.parse(usuario) : null;
    }
}

export default AuthService;