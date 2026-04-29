// CONFIGURAÇÃO EMAILJS
const EMAILJS_CONFIG = {
    publicKey: 'JQ4aYCGsmpFxgRqPm',
    serviceId: 'service_cafssjh',
    templateId: 'template_ml487mt'
};

(function() { emailjs.init(EMAILJS_CONFIG.publicKey); })();

// DADOS DO QUIZ
const questions = [
    { title: "<i class='fas fa-fire-burner'></i> Qual é o seu nível de experiência na cozinha?", options: [{ text: "Iniciante", icon: "🟢", score: 1 }, { text: "Intermediário", icon: "🟡", score: 2 }, { text: "Avançado", icon: "🔴", score: 3 }] },
    { title: "<i class='fas fa-flag'></i> Conexão com cultura moçambicana?", options: [{ text: "Sim, sou moçambicano(a)", icon: "🟢", score: 3 }, { text: "Tenho interesse", icon: "🟡", score: 2 }, { text: "Quero aprender", icon: "🔴", score: 1 }] },
    { title: "<i class='fas fa-calendar-alt'></i> Frequência que cozinha?", options: [{ text: "Todos os dias", icon: "🟢", score: 3 }, { text: "3-4 vezes/semana", icon: "🟡", score: 2 }, { text: "1-2 vezes/semana", icon: "🔴", score: 1 }] },
    { title: "<i class='fas fa-bullseye'></i> Objetivo principal?", options: [{ text: "Recriar sabores da infância", icon: "🟢", score: 3 }, { text: "Impressionar família", icon: "🟡", score: 2 }, { text: "Cozinhar rápido", icon: "🔴", score: 1 }] },
    { title: "<i class='fas fa-pepper-hot'></i> Tipo de sabor?", options: [{ text: "Fortes e temperados", icon: "🟢", score: 3 }, { text: "Equilibrados", icon: "🟡", score: 2 }, { text: "Suaves", icon: "🔴", score: 1 }] },
    { title: "<i class='fas fa-hourglass-half'></i> Tempo disponível?", options: [{ text: "1 hora ou mais", icon: "🟢", score: 3 }, { text: "30-60 minutos", icon: "🟡", score: 2 }, { text: "Menos de 30 min", icon: "🔴", score: 1 }] },
    { title: "<i class='fas fa-book'></i> Já investiu em materiais?", options: [{ text: "Sim, disposto a investir", icon: "🟢", score: 3 }, { text: "Já comprei alguns", icon: "🟡", score: 2 }, { text: "Prefiro gratuito", icon: "🔴", score: 1 }] }
];

let currentQuestion = 0;
let totalScore = 0;
let leadData = {};

function startQuiz() { showSection('quiz-section'); loadQuestion(); }

function showSection(sectionId) {
    document.querySelectorAll('.quiz-section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function loadQuestion() {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;
    document.getElementById('question-title').innerHTML = question.title;
    document.getElementById('progress-text').textContent = `Passo ${currentQuestion + 1} de ${questions.length}`;
    document.getElementById('progress-percent').textContent = `${Math.round(progress)}%`;
    document.getElementById('progress-fill').style.width = `${progress}%`;

    const container = document.getElementById('options-container');
    container.innerHTML = '';
    question.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn fade-in';
        btn.style.animationDelay = `${i * 0.1}s`;
        btn.innerHTML = `<span class="option-icon">${opt.icon}</span><span>${opt.text}</span>`;
        btn.onclick = () => selectOption(opt.score);
        container.appendChild(btn);
    });
}

function selectOption(score) {
    totalScore += score;
    currentQuestion++;
    if (currentQuestion < questions.length) { setTimeout(() => loadQuestion(), 300); }
    else { setTimeout(() => showSection('lead-capture-section'), 300); }
}

async function submitLead(event) {
    event.preventDefault();
    const submitBtn = document.getElementById('submit-btn');
    const originalText = submitBtn.innerHTML;
    
    leadData = {
        name: document.getElementById('lead-name').value,
        email: document.getElementById('lead-email').value,
        phone: document.getElementById('lead-phone').value,
        score: totalScore
    };

    submitBtn.classList.add('loading');
    submitBtn.innerHTML = '<i class="fas fa-spinner"></i> ENVIANDO...';

    try {
        const emailParams = {
            to_email: 'edilsonmauricio576@gmail.com',
            from_name: leadData.name,
            from_email: leadData.email,
            from_phone: leadData.phone || 'Não informado',
            quiz_score: totalScore,
            quiz_result: totalScore >= 15 ? 'PERFIL GOURMET' : 'PERFIL DESCOBERTA',
            timestamp: new Date().toLocaleString('pt-BR')
        };

        await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, emailParams);
        localStorage.setItem('quizLead', JSON.stringify(leadData));
        showNotification('success', '✅ Dados enviados! Preparando resultado...');

        setTimeout(() => {
            showSection('loading-section');
            setTimeout(() => showResult(), 3000);
        }, 1000);

    } catch (error) {
        console.error('Erro:', error);
        showNotification('error', '❌ Erro ao enviar. Tente novamente.');
        submitBtn.classList.remove('loading');
        submitBtn.innerHTML = originalText;
    }
}

function showNotification(type, message) {
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
    document.body.appendChild(notif);
    setTimeout(() => { notif.style.animation = 'slideInRight 0.5s ease-out reverse'; setTimeout(() => notif.remove(), 500); }, 4000);
}

function showResult() {
    if (totalScore >= 15) { showSection('result-a-section'); startTimer('timer-a', 15 * 60); createConfetti(); }
    else { showSection('result-b-section'); startTimer('timer-b', 10 * 60); }
    incrementPurchaseCounter();
}

function startTimer(elementId, duration) {
    let timer = duration;
    const el = document.getElementById(elementId);
    const interval = setInterval(() => {
        const m = Math.floor(timer / 60);
        const s = timer % 60;
        el.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        if (timer <= 0) { clearInterval(interval); el.textContent = "00:00"; el.style.color = '#ff6b6b'; }
        timer--;
    }, 1000);
}

function incrementPurchaseCounter() {
    const counter = document.getElementById('purchase-count-a') || document.getElementById('purchase-count-b');
    if (counter) {
        let count = parseInt(counter.textContent);
        setInterval(() => { if (Math.random() > 0.7) { count++; counter.textContent = count; counter.style.transform = 'scale(1.2)'; setTimeout(() => counter.style.transform = 'scale(1)', 300); } }, 10000);
    }
}

function createConfetti() {
    const colors = ['#d4af37', '#f4d47a', '#722f37', '#4ade80', '#ffffff', '#ea580c'];
    for (let i = 0; i < 80; i++) {
        setTimeout(() => {
            const conf = document.createElement('div');
            conf.className = 'confetti';
            conf.style.left = Math.random() * 100 + 'vw';
            conf.style.background = colors[Math.floor(Math.random() * colors.length)];
            conf.style.animationDuration = (Math.random() * 2 + 2) + 's';
            document.body.appendChild(conf);
            setTimeout(() => conf.remove(), 4000);
        }, i * 40);
    }
}

function createSparkles() {
    setInterval(() => {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.style.top = Math.random() * 100 + '%';
        sparkle.style.left = Math.random() * 100 + '%';
        document.querySelector('.background-container').appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 3000);
    }, 2000);
}

document.addEventListener('DOMContentLoaded', () => createSparkles());
