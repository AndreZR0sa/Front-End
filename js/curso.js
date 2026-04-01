// Configurações globais
const API_URL = "http://localhost:5116/api";
const TOKEN_KEY = "app_auth_token";

//mostrar mensagem de ERRO ou SUCESSO no Login e no Registro
const messageBox = document.getElementById("message-box");
function mostrarMensagem(texto, type= 'error'){
    if (!messageBox) return;
    messageBox.textContent = texto;
    messageBox.className = type ==='error' ? 'msg-error' : 'msg-sucess';
    messageBox.style.display = 'block';
    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 4000);
}

// DECODIFICAR O PAYLOAD DO JWT
function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g,'/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c){
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        return JSON.parse(jsonPayload);

    } catch (e) {
        console.error("Erro ao decodificar JWT:", e);
        return null;
    }
}

// Cadastro de Cursos

const cursoForm = document.getElementById('CursoForm');
const token = localStorage.getItem(TOKEN_KEY);
let userRole = null;

if (token){
    const payload = parseJwt(token);
    if (payload) {
        userRole = payload.role || payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
    }
}

const rolesArray = userRole ? (Array.isArray(userRole) ? userRole : [userRole]): [];

// bloqueio de interface
if(!token){
    mostrarMensagem("Usuário não autorizado", "error" );
    cursoForm.style.display = "none";
    setTimeout(() =>{
        console.log("Esperando um tempinho...")
    }, 5000);
    window.location.href = "index.html";
} else if (!rolesArray.includes("admin") && !rolesArray.includes("professor")){
    alert("Acesso Negado. Não tem permissão para visualizar esta página.");
    window.location.href = "index.html";
}

const tituloCurso = document.getElementById("titulo");
const descricaoCurso = document.getElementById("descricao");
const CargaHoraria = document.getElementById("carga-horaria");
const submitCurso = document.getElementById("curso-btn");

cursoForm.addEventListener("submit", async (event) =>{
    event.preventDefault();

    const titulo = tituloCurso.value;
    const descricao = descricaoCurso.value;
    const cargaHoraria = CargaHoraria.value;
    try {
        submitCurso.disabled = true;
        submitCurso.textContent = "Aguarde..."

        const resposta = await fetch(`${API_URL}/Cursos`, {
            method : "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ titulo, descricao, cargaHoraria}),
        });

        let dados = {};
        if (resposta.status !== 204){
            dados = await resposta.json();
        }
        
        if (!resposta.ok) throw new Error (dados.mensagem || "Erro ao cadastrar curso.");
        mostrarMensagem("Curso cadastrado com sucesso!", "sucess");
        cursoForm.reset();


    } catch (error) {
        mostrarMensagem(error.message, "error");
        // Voltar aqui
    } finally{
        submitCurso.disabled = false;
        submitCurso.textContent = "Salvar Curso";
    }
});


