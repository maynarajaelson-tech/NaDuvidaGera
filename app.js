// ============================================
// NA DÚVIDA GERA! - Gerador de Números EuroMilhões
// ============================================

// Configuração inicial do aplicativo
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar todas as funcionalidades
    initApp();
});

// ===== DADOS E CONFIGURAÇÕES =====

// Dados históricos de exemplo (seriam substituídos por API real)
const historicalData = {
    lastUpdate: "2024-12-15",
    totalDraws: 100,
    numbers: {
        // Frequência de cada número (1-50) nos últimos 100 sorteios
        frequency: [12, 8, 15, 9, 11, 14, 10, 13, 7, 16, 8, 12, 9, 11, 10, 14, 13, 8, 12, 15, 
                    9, 11, 10, 13, 7, 16, 8, 12, 9, 11, 10, 14, 13, 8, 12, 15, 9, 11, 10, 13, 
                    7, 16, 8, 12, 9, 11, 10, 14, 13, 8],
        // Última vez que cada número apareceu (sorteios atrás)
        lastSeen: [1, 5, 0, 8, 2, 1, 12, 3, 20, 0, 7, 2, 15, 4, 6, 1, 3, 18, 2, 0,
                   9, 4, 11, 3, 22, 1, 5, 2, 14, 3, 8, 1, 4, 19, 2, 0, 10, 5, 12, 3,
                   21, 1, 6, 2, 16, 4, 9, 1, 5, 17]
    },
    stars: {
        // Frequência de cada estrela (1-12) nos últimos 100 sorteios
        frequency: [18, 15, 20, 16, 14, 19, 17, 21, 13, 22, 16, 18],
        // Última vez que cada estrela apareceu (sorteios atrás)
        lastSeen: [1, 3, 0, 5, 8, 1, 4, 0, 12, 1, 6, 2]
    },
    recentDraws: [
        {date: "13/12/2024", prize: "€ 130.000.000", numbers: [7, 14, 23, 35, 42], stars: [3, 8]},
        {date: "10/12/2024", prize: "€ 100.000.000", numbers: [2, 11, 19, 28, 45], stars: [5, 10]},
        {date: "06/12/2024", prize: "€ 85.000.000", numbers: [9, 16, 27, 33, 49], stars: [2, 7]}
    ]
};

// URLs de imagens de trevo da sorte (pode adicionar mais)
const cloverImages = [
    'https://images.unsplash.com/photo-1562591515-2d92237d0684?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1562591515-2d92237d0684?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
    'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
];

// Configurações dos perfis de geração
const profiles = {
    hot: {
        name: "Quentes",
        description: "Foco em números que apareceram recentemente",
        weights: {
            frequency: 0.6,    // 60% peso na frequência
            lastSeen: 0.2,     // 20% peso no atraso (inverso)
            recency: 0.2       // 20% peso na recência
        }
    },
    cold: {
        name: "Atrasados",
        description: "Foco em números que não aparecem há tempo",
        weights: {
            frequency: 0.2,    // 20% peso na frequência
            lastSeen: 0.6,     // 60% peso no atraso
            recency: 0.2       // 20% peso na recência
        }
    },
    balanced: {
        name: "Equilibrados",
        description: "Combinação balanceada de todos os fatores",
        weights: {
            frequency: 0.4,    // 40% peso na frequência
            lastSeen: 0.4,     // 40% peso no atraso
            recency: 0.2       // 20% peso na recência
        }
    },
    random: {
        name: "Aleatório",
        description: "Seleção completamente aleatória",
        weights: {
            frequency: 0.0,    // 0% peso na frequência
            lastSeen: 0.0,     // 0% peso no atraso
            recency: 0.0       // 0% peso na recência
        }
    }
};

// Estado atual do aplicativo
let appState = {
    currentProfile: 'balanced',
    acceptedTerms: false,
    lastGeneratedNumbers: null,
    lastGeneratedStars: null
};

// ===== INICIALIZAÇÃO DO APLICATIVO =====

function initApp() {
    console.log("Na Dúvida Gera! - Inicializando aplicativo...");
    
    // Carregar imagem aleatória de trevo
    loadRandomClover();
    
    // Inicializar eventos
    setupEventListeners();
    
    // Inicializar estatísticas
    initializeStatistics();
    
    // Inicializar gráfico
    initializeChart();
    
    // Verificar se já aceitou termos (do localStorage)
    checkSavedTerms();
    
    // Configurar PWA
    setupPWA();
    
    // Atualizar data dos termos
    updateTermsDate();
    
    console.log("Aplicativo inicializado com sucesso!");
}

// ===== MANIPULAÇÃO DO DOM E EVENTOS =====

function setupEventListeners() {
    // Menu mobile
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.innerHTML = navMenu.classList.contains('active') 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
    }
    
    // Fechar menu ao clicar em um link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });
    
    // Botões de perfil
    document.querySelectorAll('.profile-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Remover classe active de todos os botões
            document.querySelectorAll('.profile-btn').forEach(b => {
                b.classList.remove('active');
            });
            
            // Adicionar classe active ao botão clicado
            this.classList.add('active');
            
            // Atualizar perfil selecionado
            const profile = this.getAttribute('data-profile');
            appState.currentProfile = profile;
            
            console.log(`Perfil selecionado: ${profiles[profile].name}`);
        });
    });
    
    // Checkbox de termos
    const termsCheckbox = document.getElementById('accept-terms');
    if (termsCheckbox) {
        termsCheckbox.addEventListener('change', function() {
            appState.acceptedTerms = this.checked;
            updateGenerateButtonState();
            
            // Salvar no localStorage
            if (this.checked) {
                localStorage.setItem('naduvidagera_terms_accepted', 'true');
                localStorage.setItem('naduvidagera_terms_date', new Date().toISOString());
            }
        });
    }
    
    // Botão gerar
    const generateBtn = document.getElementById('generate-btn');
    if (generateBtn) {
        generateBtn.addEventListener('click', generateNumbers);
    }
    
    // Modal de termos
    const acceptModalBtn = document.getElementById('accept-modal-btn');
    if (acceptModalBtn) {
        acceptModalBtn.addEventListener('click', function() {
            document.getElementById('accept-terms').checked = true;
            appState.acceptedTerms = true;
            updateGenerateButtonState();
            
            // Fechar modal
            document.querySelector('.modal').classList.remove('active');
            
            // Salvar no localStorage
            localStorage.setItem('naduvidagera_terms_accepted', 'true');
            localStorage.setItem('naduvidagera_terms_date', new Date().toISOString());
        });
    }
    
    // Mostrar modal de termos ao clicar no link
    document.querySelectorAll('.terms-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector('.modal').classList.add('active');
        });
    });
    
    // Fechar modal ao clicar fora
    document.querySelector('.modal').addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });
}

// ===== FUNÇÕES PRINCIPAIS =====

// Carregar imagem aleatória de trevo da sorte
function loadRandomClover() {
    const cloverContainer = document.getElementById('random-clover');
    if (!cloverContainer || cloverImages.length === 0) return;
    
    // Selecionar imagem aleatória
    const randomIndex = Math.floor(Math.random() * cloverImages.length);
    const imgUrl = cloverImages[randomIndex];
    
    // Preload com fallback local se a imagem externa falhar
    const fallback = 'assets/trevo-da-sorte.svg';
    const temp = new Image();
    temp.crossOrigin = 'anonymous';
    temp.src = imgUrl;
    temp.onload = function() {
        const img = document.createElement('img');
        img.src = imgUrl;
        img.alt = "Trevo da sorte";
        img.className = "clover-img";
        img.loading = "lazy";
        cloverContainer.innerHTML = '';
        cloverContainer.appendChild(img);
        console.log(`Trevo da sorte carregado: ${imgUrl}`);
    };
    temp.onerror = function() {
        // Usa fallback local
        const img = document.createElement('img');
        img.src = fallback;
        img.alt = "Trevo da sorte";
        img.className = "clover-img";
        img.loading = "lazy";
        cloverContainer.innerHTML = '';
        cloverContainer.appendChild(img);
        console.warn(`Falha ao carregar ${imgUrl}, usando fallback: ${fallback}`);
    };
}

// Verificar termos salvos no localStorage
function checkSavedTerms() {
    const savedTerms = localStorage.getItem('naduvidagera_terms_accepted');
    const savedDate = localStorage.getItem('naduvidagera_terms_date');
    
    if (savedTerms === 'true') {
        // Verificar se não passou muito tempo (ex: 30 dias)
        const savedDateObj = new Date(savedDate);
        const currentDate = new Date();
        const daysDiff = (currentDate - savedDateObj) / (1000 * 60 * 60 * 24);
        
        if (daysDiff < 30) {
            // Ainda válido
            document.getElementById('accept-terms').checked = true;
            appState.acceptedTerms = true;
            updateGenerateButtonState();
            console.log("Termos já aceitos anteriormente");
        } else {
            // Passou muito tempo, pedir novamente
            console.log("Termos aceitos há muito tempo, solicitando novamente");
            localStorage.removeItem('naduvidagera_terms_accepted');
            localStorage.removeItem('naduvidagera_terms_date');
        }
    }
}

// Atualizar estado do botão gerar
function updateGenerateButtonState() {
    const generateBtn = document.getElementById('generate-btn');
    const generateHint = document.querySelector('.generate-hint');
    
    if (appState.acceptedTerms) {
        generateBtn.disabled = false;
        generateHint.textContent = "Clique para gerar sua combinação!";
        generateHint.style.color = "#2e7d32";
    } else {
        generateBtn.disabled = true;
        generateHint.textContent = "Você precisa aceitar os termos para gerar um jogo";
        generateHint.style.color = "#f44336";
    }
}

// Gerar números baseado no perfil selecionado
function generateNumbers() {
    if (!appState.acceptedTerms) {
        alert("Por favor, aceite os termos de uso antes de gerar números.");
        document.querySelector('.modal').classList.add('active');
        return;
    }
    
    console.log(`Gerando números com perfil: ${appState.currentProfile}`);
    
    // Mostrar loading
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');
    
    loading.classList.add('active');
    results.classList.remove('active');
    
    // Simular processamento (em produção, seria instantâneo)
    setTimeout(() => {
        // Gerar números com base no algoritmo
        const numbers = generateNumbersByProfile(appState.currentProfile);
        const stars = generateStarsByProfile(appState.currentProfile);
        
        // Atualizar estado
        appState.lastGeneratedNumbers = numbers;
        appState.lastGeneratedStars = stars;
        
        // Mostrar resultados
        displayResults(numbers, stars);
        
        // Esconder loading
        loading.classList.remove('active');
        
        // Registrar no console
        console.log(`Números gerados: ${numbers.join(', ')} | Estrelas: ${stars.join(', ')}`);
        
        // Rolar para os resultados
        results.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Atualizar estatísticas (para mostrar onde esses números se encaixam)
        updateStatisticsWithGenerated(numbers, stars);
        
    }, 1500); // Simular 1.5s de processamento
}

// Algoritmo de geração de números
function generateNumbersByProfile(profile) {
    const profileConfig = profiles[profile];
    const numbers = [];
    
    if (profile === 'random') {
        // Geração completamente aleatória
        while (numbers.length < 5) {
            const num = Math.floor(Math.random() * 50) + 1;
            if (!numbers.includes(num)) {
                numbers.push(num);
            }
        }
        numbers.sort((a, b) => a - b);
        return numbers;
    }
    
    // Calcular scores para cada número (1-50)
    const scores = [];
    for (let i = 1; i <= 50; i++) {
        const idx = i - 1;
        const freqScore = historicalData.numbers.frequency[idx] / 100; // Normalizar
        const lastSeenScore = historicalData.numbers.lastSeen[idx] / 50; // Normalizar (inverso)
        const recencyScore = historicalData.recentDraws[0].numbers.includes(i) ? 1 : 0;
        
        // Calcular score total com pesos do perfil
        const totalScore = 
            (freqScore * profileConfig.weights.frequency) +
            (lastSeenScore * profileConfig.weights.lastSeen) +
            (recencyScore * profileConfig.weights.recency);
        
        scores.push({
            number: i,
            score: totalScore
        });
    }
    
    // Ordenar por score (maior primeiro)
    scores.sort((a, b) => b.score - a.score);
    
    // Selecionar 5 números únicos com probabilidade ponderada
    const selectedNumbers = [];
    while (selectedNumbers.length < 5) {
        // Criar distribuição de probabilidade baseada nos scores
        const totalScore = scores.reduce((sum, item) => sum + item.score, 0);
        const randomValue = Math.random() * totalScore;
        
        let cumulativeScore = 0;
        for (const item of scores) {
            cumulativeScore += item.score;
            if (cumulativeScore >= randomValue && !selectedNumbers.includes(item.number)) {
                selectedNumbers.push(item.number);
                break;
            }
        }
    }
    
    // Ordenar os números selecionados
    selectedNumbers.sort((a, b) => a - b);
    return selectedNumbers;
}

// Algoritmo de geração de estrelas
function generateStarsByProfile(profile) {
    const profileConfig = profiles[profile];
    const stars = [];
    
    if (profile === 'random') {
        // Geração completamente aleatória
        while (stars.length < 2) {
            const star = Math.floor(Math.random() * 12) + 1;
            if (!stars.includes(star)) {
                stars.push(star);
            }
        }
        stars.sort((a, b) => a - b);
        return stars;
    }
    
    // Calcular scores para cada estrela (1-12)
    const scores = [];
    for (let i = 1; i <= 12; i++) {
        const idx = i - 1;
        const freqScore = historicalData.stars.frequency[idx] / 100; // Normalizar
        const lastSeenScore = historicalData.stars.lastSeen[idx] / 50; // Normalizar (inverso)
        const recencyScore = historicalData.recentDraws[0].stars.includes(i) ? 1 : 0;
        
        // Calcular score total com pesos do perfil
        const totalScore = 
            (freqScore * profileConfig.weights.frequency) +
            (lastSeenScore * profileConfig.weights.lastSeen) +
            (recencyScore * profileConfig.weights.recency);
        
        scores.push({
            star: i,
            score: totalScore
        });
    }
    
    // Ordenar por score (maior primeiro)
    scores.sort((a, b) => b.score - a.score);
    
    // Selecionar 2 estrelas únicas com probabilidade ponderada
    const selectedStars = [];
    while (selectedStars.length < 2) {
        // Criar distribuição de probabilidade baseada nos scores
        const totalScore = scores.reduce((sum, item) => sum + item.score, 0);
        const randomValue = Math.random() * totalScore;
        
        let cumulativeScore = 0;
        for (const item of scores) {
            cumulativeScore += item.score;
            if (cumulativeScore >= randomValue && !selectedStars.includes(item.star)) {
                selectedStars.push(item.star);
                break;
            }
        }
    }
    
    // Ordenar as estrelas selecionadas
    selectedStars.sort((a, b) => a - b);
    return selectedStars;
}

// Exibir resultados na tela
function displayResults(numbers, stars) {
    const results = document.getElementById('results');
    
    // Determinar perfil atual
    const profileName = profiles[appState.currentProfile].name;
    const profileDesc = profiles[appState.currentProfile].description;
    
    // Calcular algumas estatísticas sobre os números gerados
    const sum = numbers.reduce((a, b) => a + b, 0);
    const avg = sum / numbers.length;
    const evenCount = numbers.filter(n => n % 2 === 0).length;
    const oddCount = numbers.length - evenCount;
    
    // Criar HTML dos resultados
    results.innerHTML = `
        <div class="results-header">
            <h3><i class="fas fa-ticket-alt"></i> Seu Jogo Gerado</h3>
            <p>Perfil: <strong>${profileName}</strong> - ${profileDesc}</p>
            <p class="generated-time">Gerado em: ${new Date().toLocaleString('pt-PT')}</p>
        </div>
        
        <div class="game-numbers">
            ${numbers.map(num => `
                <div class="number-ball" data-number="${num}">
                    <span>${num}</span>
                </div>
            `).join('')}
        </div>
        
        <div class="game-stars">
            ${stars.map(star => `
                <div class="star-ball" data-star="${star}">
                    <span>${star}</span>
                </div>
            `).join('')}
        </div>
        
        <div class="game-info">
            <h4><i class="fas fa-chart-pie"></i> Estatísticas do seu jogo</h4>
            <div class="game-details">
                <div class="detail-item">
                    <div class="detail-value">${sum}</div>
                    <div class="detail-label">Soma total</div>
                </div>
                <div class="detail-item">
                    <div class="detail-value">${avg.toFixed(1)}</div>
                    <div class="detail-label">Média</div>
                </div>
                <div class="detail-item">
                    <div class="detail-value">${evenCount}</div>
                    <div class="detail-label">Pares</div>
                </div>
                <div class="detail-item">
                    <div class="detail-value">${oddCount}</div>
                    <div class="detail-label">Ímpares</div>
                </div>
            </div>
        </div>
        
        <div class="game-actions">
            <button class="btn-secondary" id="save-game">
                <i class="fas fa-save"></i> Salvar Jogo
            </button>
            <button class="btn-secondary" id="generate-again">
                <i class="fas fa-redo"></i> Gerar Outro
            </button>
            <button class="btn-secondary" id="share-game">
                <i class="fas fa-share-alt"></i> Compartilhar
            </button>
        </div>
        
        <div class="game-note">
            <p><i class="fas fa-info-circle"></i> Esta combinação foi gerada com base em estatísticas históricas. Lembre-se: a loteria é um jogo de sorte e não há garantias de ganhos.</p>
        </div>
    `;
    
    // Adicionar eventos aos botões de ação
    document.getElementById('save-game')?.addEventListener('click', saveGeneratedGame);
    document.getElementById('generate-again')?.addEventListener('click', generateNumbers);
    document.getElementById('share-game')?.addEventListener('click', shareGeneratedGame);
    
    // Animar os números
    animateResults();
    
    // Mostrar resultados
    results.classList.add('active');
}

// Animar os resultados (entrada dos números)
function animateResults() {
    setTimeout(() => {
        document.querySelectorAll('.number-ball').forEach((ball, index) => {
            setTimeout(() => {
                ball.style.transform = 'scale(1)';
                ball.style.opacity = '1';
            }, index * 150);
        });
        
        document.querySelectorAll('.star-ball').forEach((ball, index) => {
            setTimeout(() => {
                ball.style.transform = 'scale(1)';
                ball.style.opacity = '1';
            }, (index + 5) * 150);
        });
    }, 100);
}

// Salvar jogo gerado
function saveGeneratedGame() {
    if (!appState.lastGeneratedNumbers || !appState.lastGeneratedStars) return;
    
    const game = {
        numbers: appState.lastGeneratedNumbers,
        stars: appState.lastGeneratedStars,
        profile: appState.currentProfile,
        timestamp: new Date().toISOString()
    };
    
    // Obter jogos salvos do localStorage
    let savedGames = JSON.parse(localStorage.getItem('naduvidagera_saved_games') || '[]');
    
    // Adicionar novo jogo
    savedGames.push(game);
    
    // Limitar a 10 jogos salvos
    if (savedGames.length > 10) {
        savedGames = savedGames.slice(-10);
    }
    
    // Salvar de volta no localStorage
    localStorage.setItem('naduvidagera_saved_games', JSON.stringify(savedGames));
    
    // Feedback visual
    const saveBtn = document.getElementById('save-game');
    const originalHTML = saveBtn.innerHTML;
    
    saveBtn.innerHTML = '<i class="fas fa-check"></i> Jogo Salvo!';
    saveBtn.style.backgroundColor = '#4caf50';
    
    setTimeout(() => {
        saveBtn.innerHTML = originalHTML;
        saveBtn.style.backgroundColor = '';
    }, 2000);
    
    console.log('Jogo salvo:', game);
    alert(`Jogo salvo com sucesso!\nNúmeros: ${game.numbers.join(', ')}\nEstrelas: ${game.stars.join(', ')}`);
}

// Compartilhar jogo gerado
function shareGeneratedGame() {
    if (!appState.lastGeneratedNumbers || !appState.lastGeneratedStars) return;
    
    const numbersStr = appState.lastGeneratedNumbers.join(', ');
    const starsStr = appState.lastGeneratedStars.join(', ');
    const profileName = profiles[appState.currentProfile].name;
    
    const shareText = `Meu jogo do EuroMilhões gerado no "Na Dúvida, Gera!":\n\nNúmeros: ${numbersStr}\nEstrelas: ${starsStr}\nPerfil: ${profileName}\n\nGere seu jogo em: https://naduvidagera.com`;
    
    // Verificar se a API de compartilhamento está disponível
    if (navigator.share) {
        navigator.share({
            title: 'Meu jogo do EuroMilhões',
            text: shareText,
            url: 'https://naduvidagera.com'
        })
        .then(() => console.log('Jogo compartilhado com sucesso!'))
        .catch(error => {
            console.log('Erro ao compartilhar:', error);
            fallbackShare(shareText);
        });
    } else {
        // Fallback para copiar para a área de transferência
        fallbackShare(shareText);
    }
}

// Fallback para compartilhamento (copiar para área de transferência)
function fallbackShare(text) {
    navigator.clipboard.writeText(text)
        .then(() => {
            alert('Jogo copiado para a área de transferência! Cole nas suas redes sociais.');
        })
        .catch(err => {
            console.error('Erro ao copiar:', err);
            alert('Copie manualmente:\n\n' + text);
        });
}

// ===== ESTATÍSTICAS E GRÁFICOS =====

// Inicializar estatísticas
function initializeStatistics() {
    // Calcular números mais quentes (maior frequência)
    const hotNumbers = calculateHotNumbers(5);
    displayStatNumbers('hot-numbers', hotNumbers, 'hot');
    
    // Calcular números mais atrasados (maior lastSeen)
    const coldNumbers = calculateColdNumbers(5);
    displayStatNumbers('cold-numbers', coldNumbers, 'cold');
    
    // Calcular estrelas mais quentes
    const hotStars = calculateHotStars(2);
    displayStatNumbers('hot-stars', hotStars, 'star-hot');
    
    // Calcular estrelas mais atrasadas
    const coldStars = calculateColdStars(2);
    displayStatNumbers('cold-stars', coldStars, 'star-cold');
}

// Calcular números mais quentes
function calculateHotNumbers(count = 5) {
    const numbersWithFrequency = [];
    
    for (let i = 1; i <= 50; i++) {
        numbersWithFrequency.push({
            number: i,
            frequency: historicalData.numbers.frequency[i-1],
            lastSeen: historicalData.numbers.lastSeen[i-1]
        });
    }
    
    // Ordenar por frequência (maior primeiro)
    numbersWithFrequency.sort((a, b) => b.frequency - a.frequency);
    
    // Retornar os primeiros 'count' números
    return numbersWithFrequency.slice(0, count).map(item => item.number);
}

// Calcular números mais atrasados
function calculateColdNumbers(count = 5) {
    const numbersWithLastSeen = [];
    
    for (let i = 1; i <= 50; i++) {
        numbersWithLastSeen.push({
            number: i,
            frequency: historicalData.numbers.frequency[i-1],
            lastSeen: historicalData.numbers.lastSeen[i-1]
        });
    }
    
    // Ordenar por lastSeen (maior primeiro - mais atrasados)
    numbersWithLastSeen.sort((a, b) => b.lastSeen - a.lastSeen);
    
    // Retornar os primeiros 'count' números
    return numbersWithLastSeen.slice(0, count).map(item => item.number);
}

// Calcular estrelas mais quentes
function calculateHotStars(count = 2) {
    const starsWithFrequency = [];
    
    for (let i = 1; i <= 12; i++) {
        starsWithFrequency.push({
            star: i,
            frequency: historicalData.stars.frequency[i-1],
            lastSeen: historicalData.stars.lastSeen[i-1]
        });
    }
    
    // Ordenar por frequência (maior primeiro)
    starsWithFrequency.sort((a, b) => b.frequency - a.frequency);
    
    // Retornar as primeiras 'count' estrelas
    return starsWithFrequency.slice(0, count).map(item => item.star);
}

// Calcular estrelas mais atrasadas
function calculateColdStars(count = 2) {
    const starsWithLastSeen = [];
    
    for (let i = 1; i <= 12; i++) {
        starsWithLastSeen.push({
            star: i,
            frequency: historicalData.stars.frequency[i-1],
            lastSeen: historicalData.stars.lastSeen[i-1]
        });
    }
    
    // Ordenar por lastSeen (maior primeiro - mais atrasadas)
    starsWithLastSeen.sort((a, b) => b.lastSeen - a.lastSeen);
    
    // Retornar as primeiras 'count' estrelas
    return starsWithLastSeen.slice(0, count).map(item => item.star);
}

// Exibir números/estrelas nas estatísticas
function displayStatNumbers(elementId, numbers, type = 'hot') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    element.innerHTML = '';
    
    numbers.forEach(num => {
        const numberEl = document.createElement('div');
        numberEl.className = 'stat-number';
        numberEl.textContent = num;
        
        // Adicionar tooltip com informações adicionais
        const tooltip = document.createElement('div');
        tooltip.className = 'stat-tooltip';
        
        let tooltipText = `Número ${num}`;
        if (type.includes('hot')) {
            const freq = type.includes('star') 
                ? historicalData.stars.frequency[num-1]
                : historicalData.numbers.frequency[num-1];
            tooltipText += ` - Apareceu ${freq} vezes nos últimos 100 sorteios`;
        } else {
            const lastSeen = type.includes('star')
                ? historicalData.stars.lastSeen[num-1]
                : historicalData.numbers.lastSeen[num-1];
            tooltipText += ` - Não aparece há ${lastSeen} sorteios`;
        }
        
        tooltip.textContent = tooltipText;
        numberEl.appendChild(tooltip);
        
        element.appendChild(numberEl);
    });
}

// Atualizar estatísticas com números gerados
function updateStatisticsWithGenerated(numbers, stars) {
    // Esta função poderia atualizar visualmente as estatísticas
    // para mostrar onde os números gerados se encaixam
    
    console.log(`Atualizando estatísticas para números: ${numbers}, estrelas: ${stars}`);
    
    // Em uma versão futura, poderia-se destacar visualmente
    // os números gerados nas listas de estatísticas
}

// Inicializar gráfico
function initializeChart() {
    const ctx = document.getElementById('frequency-chart');
    if (!ctx) return;
    
    // Preparar dados para o gráfico
    const labels = Array.from({length: 50}, (_, i) => i + 1);
    const data = historicalData.numbers.frequency;
    
    // Cores baseadas na frequência
    const backgroundColors = data.map(freq => {
        // Normalizar frequência para obter intensidade de cor
        const normalized = freq / Math.max(...data);
        return `rgba(46, 125, 50, ${0.3 + normalized * 0.7})`;
    });
    
    // Criar gráfico
    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Frequência nos últimos 100 sorteios',
                data: data,
                backgroundColor: backgroundColors,
                borderColor: 'rgba(46, 125, 50, 1)',
                borderWidth: 1,
                borderRadius: 5,
                hoverBackgroundColor: 'rgba(46, 125, 50, 0.8)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const lastSeen = historicalData.numbers.lastSeen[context.dataIndex];
                            return `Número ${context.label}: ${value} aparições | Última: há ${lastSeen} sorteios`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Frequência'
                    },
                    ticks: {
                        stepSize: 1
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Números (1-50)'
                    },
                    ticks: {
                        maxTicksLimit: 25
                    }
                }
            }
        }
    });
    
    console.log("Gráfico de frequência inicializado");
}

// ===== PWA (PROGRESSIVE WEB APP) =====

function setupPWA() {
    // Verificar se o navegador suporta service workers
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('ServiceWorker registrado com sucesso:', registration.scope);
                })
                .catch(error => {
                    console.log('Falha ao registrar ServiceWorker:', error);
                });
        });
    }
    
    // Detectar se o app está sendo executado como PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
        console.log('Executando como PWA instalado');
        document.body.classList.add('pwa-mode');
    }
    
    // Adicionar botão de instalação em versões futuras
    setupInstallPrompt();
}

function setupInstallPrompt() {
    let deferredPrompt;
    
    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevenir o prompt automático
        e.preventDefault();
        deferredPrompt = e;
        
        // Mostrar botão de instalação (poderia ser implementado em versão futura)
        console.log('PWA pode ser instalado');
        
        // Em uma versão futura, poderia-se mostrar um botão "Instalar App"
        // que chama deferredPrompt.prompt() quando clicado
    });
}

// ===== OUTRAS FUNÇÕES UTILITÁRIAS =====

// Atualizar data dos termos
function updateTermsDate() {
    const termsDate = document.getElementById('terms-date');
    if (termsDate) {
        const now = new Date();
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        termsDate.textContent = now.toLocaleDateString('pt-PT', options);
    }
}

// Simular obtenção de próximos sorteios
function getNextDraw() {
    const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const today = new Date();
    let nextDrawDay;
    
    // EuroMilhões: terças e sextas
    if (today.getDay() <= 2 || today.getDay() === 5) { // Terça ou sexta
        nextDrawDay = today.getDay() === 2 ? 'Sexta-feira' : 'Terça-feira';
    } else {
        // Calcular próxima terça ou sexta
        const daysUntilTuesday = (2 - today.getDay() + 7) % 7;
        const daysUntilFriday = (5 - today.getDay() + 7) % 7;
        
        nextDrawDay = daysUntilTuesday < daysUntilFriday ? 'Terça-feira' : 'Sexta-feira';
    }
    
    return nextDrawDay;
}

// Atualizar próximo sorteio na página
function updateNextDraw() {
    const nextDrawElement = document.getElementById('next-draw-day');
    if (nextDrawElement) {
        nextDrawElement.textContent = getNextDraw();
    }
}

// Chamar inicialização do próximo sorteio
updateNextDraw();

// ===== EXPORTAÇÃO PARA ESCOPO GLOBAL =====
// (para debugging e possível extensão)
window.naduVidaGera = {
    version: '1.0.0',
    generateNumbers,
    saveGeneratedGame,
    shareGeneratedGame,
    getAppState: () => appState,
    getHistoricalData: () => historicalData
};

console.log("Na Dúvida Gera! v1.0.0 pronto para uso");