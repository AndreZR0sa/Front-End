//Configurações Globais

const API_URL = "http://localhost:5116/api";
const TOKEN_KEY = "app_auth_token";

//mostrar mensagem de ERRO ou SUCESSO no Login e no Registro
const messageBox = document.getElementById("message-box");
function mostrarMensagem(texto, type='error'){
    if(!messageBox)return;
    messageBox.textContent = texto;
    messageBox.className = type ==='error' ? 'msg-error' : 'msg-sucess';
    messageBox.style.display = 'block';
    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 4000);
}

//LOGIN
const loginForm = document.getElementById('login-form');
if(loginForm){
    const loginEmail = document.getElementById('login-email');
    const loginSenha = document.getElementById('login-password');
    const loginBtn = document.getElementById('login-btn');

    const loginSection = document.getElementById('login-section');
    const dashboardSection = document.getElementById('dashboard-section');
    const fetchDataBtn = document.getElementById('fetch-data-btn');
    const apiDataBox = document.getElementById('api-data');
    const logoutBtn = document.getElementById('logout-btn');

    if(fetchDataBtn){
    fetchDataBtn.addEventListener('click', () => {
        window.location.href = 'curso.html'; // 👈 nome do seu arquivo
    });
}

    function initIndex(){
        const token = localStorage.getItem(TOKEN_KEY);
        if(token){   
            loginSection.classList.add('hidden');
            dashboardSection.classList.remove('hidden');
           }else{ 
            dashboardSection.classList.add('hidden');
            loginSection.classList.remove('hidden');
           }
    }

    loginForm.addEventListener('submit', async(event) =>{
        event.preventDefault();
        const email = loginEmail.value;
        const password = loginSenha.value;

        try{
            loginBtn.disabled = true;
            loginBtn.textContent = 'Aguarde...';

            const response = await fetch(`${API_URL}/Auth/login`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email, password})
            });
            const dados = await response.json();

            if(!response.ok)
                throw new Error(dados.mensagem || 'Credenciais inválidas');

            if(dados.token){
                localStorage.setItem(TOKEN_KEY,dados.token);
                /* sessionStorage.setItem('userEmail', email); */
                initIndex();
            }

        } catch (error){
            mostrarMensagem(error, 'error')
        } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Entrar';
        }
    });
    function logout() {
        // deleta as informações do Token que foram guardadas localmente
        localStorage.removeItem(TOKEN_KEY);
        // chama a função para mostrar/esconder login
        initIndex();
        // esconde a sessão com dados daapi
        apiDataBox.style.display = 'none';
    }
    // escuta do botão de logout
    logoutBtn.addEventListener('click', logout);
    initIndex();
}

// REGISTRO
const registroForm = document.getElementById('register-form')
if(registroForm){
    //o if vai ser utilizado para redirecionar o usuário de volta para a página principal caso já esteja logado
    if(localStorage.getItem(TOKEN_KEY)){
        window.location.href = 'index.html'
    }

    const nomeR = document.getElementById('name')
    const emailR = document.getElementById('email')
    const senhaR = document.getElementById('password')
    const confirmarSenhaR = document.getElementById('confirm-password')
    const usuarioR = document.getElementById('role')
    const botaoEnviar = document.getElementById('submit-btn')
    const formRegistro = document.getElementById('register-form')

    formRegistro.addEventListener('submit', async (event) => {
        event.preventDefault();
        const nome = nomeR.value
        const email = emailR.value;
        const password = senhaR.value;
        const confirmarSenha = confirmarSenhaR.value;
        const role = usuarioR.value;

        if(password !== confirmarSenha){
            return mostrarMensagem('As senhas não coincindem', 'error');
        }
        try{
            botaoEnviar.disabled = true;
            botaoEnviar.textContent = 'Aguarde...';

            const resposta = await fetch (`${API_URL}/Auth/register`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({nome, email, password, role})
            });
            const dados = await resposta.json();

            if(!resposta.ok) throw new Error(dados.mensagem || 'Erro ao criar sua conta.' );
            alert('Conta criada com sucesso! Faça seu login.');
            window.location.href = 'index.html';

        } catch (error){
            mostrarMensagem(error, 'error')
        } finally {
            botaoEnviar.disabled = false;
            botaoEnviar.textContent = 'Registrar';
        }

    })


}
