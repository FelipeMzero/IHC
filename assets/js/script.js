const menuButtons = document.querySelectorAll('.menu-btn');
const screens = document.querySelectorAll('.screen');
const productButtons = document.querySelectorAll('.product-btn');
const voiceBtn = document.getElementById('voiceBtn');
const feedback = document.getElementById('vendaFeedback');
const shareWhatsAppBtn = document.getElementById('shareWhatsApp');

let vendasRegistradas = [];
let despesasRegistradas = [];

carregarDados();

function carregarDados() {
    const dadosSalvos = localStorage.getItem('empreeende_dados');
    if (dadosSalvos) {
        const dados = JSON.parse(dadosSalvos);
        vendasRegistradas = dados.vendas || [];
        despesasRegistradas = dados.despesas || [];
        if (vendasRegistradas.length > 0) {
            vendasRegistradas = vendasRegistradas.map(v => ({...v, data: new Date(v.data)}));
        }
    }
}

function salvarDados() {
    const dados = {
        vendas: vendasRegistradas,
        despesas: despesasRegistradas,
        ultimaAtualizacao: new Date().toISOString()
    };
    localStorage.setItem('empreeende_dados', JSON.stringify(dados));
    gerarJson();
}

function gerarJson() {
    const dados = {
        empresa: "Empreeende +",
        dataGeracao: new Date().toLocaleString('pt-BR'),
        resumo: {
            totalVendas: vendasRegistradas.reduce((acc, v) => acc + v.preco, 0),
            totalDespesas: despesasRegistradas.reduce((acc, d) => acc + d.valor, 0),
            lucro: vendasRegistradas.reduce((acc, v) => acc + v.preco, 0) - despesasRegistradas.reduce((acc, d) => acc + d.valor, 0)
        },
        vendas: vendasRegistradas,
        despesas: despesasRegistradas
    };
    console.log('=== vendas.json ===');
    console.log(JSON.stringify(dados, null, 2));
    return dados;
}

menuButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const screenId = btn.dataset.screen;
        
        menuButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        screens.forEach(screen => {
            screen.classList.remove('active');
        });
        
        document.getElementById(screenId).classList.add('active');
        
        if (screenId === 'financas') {
            atualizarFinancas();
        } else if (screenId === 'relatorio') {
            atualizarRelatorio();
        }
    });
});

const productData = {
    marmita: { nome: 'Marmita', preco: 12.00 },
    suco: { nome: 'Suco', preco: 5.00 },
    doce: { nome: 'Doce', preco: 3.00 }
};

const productFalas = {
    marmita: 'uma marmita',
    suco: 'um suco',
    doce: 'um doce'
};

const estoqueIcons = {
    arroz: '🍚', feijao: '🫘', carne: '🥩', frango: '🍗', peixe: '🐟',
    acucar: '🍯', sal: '🧂', oleo: '🛢️', farinha: '🌾', leite: '🥛',
    ovo: '🥚', queijo: '🧀', pao: '🍞', laranja: '🍊', banana: '🍌',
    mamao: '🍈', cafe: '☕', agua: '💧', refrigerante: '🥤', cerveja: '🍺',
    sabonete: '🧼', papel: '📄', sacola: '🛍️', embolagem: '📦',
    tempero: '🧄', cebola: '🧅', alho: '🧄', tomate: '🍅', batata: '🥔',
    alface: '🥬', cenoura: '🥕', brocolis: '🥦', limao: '🍋', manga: '🥭',
    default: '📦'
};

const itemKeywords = {
    arroz: ['arroz', 'arroz branco'], feijao: ['feijão', 'feijao'], 
    carne: ['carne', 'carnes', 'bife'], frango: ['frango', 'galinha'],
    peixe: ['peixe', 'pescado'], acucar: ['açúcar', 'acucar'],
    sal: ['sal'], oleo: ['óleo', 'oleo'], farinha: ['farinha'],
    leite: ['leite'], ovo: ['ovo'], queijo: ['queijo'], pao: ['pão', 'pao'],
    laranja: ['laranja'], banana: ['banana'], mamao: ['mamão', 'mamao'],
    cafe: ['café', 'cafe'], agua: ['água', 'agua'], 
    refrigerante: ['refrigerante', 'refri'], tempero: ['tempero'],
    cebola: ['cebola'], alho: ['alho'], tomate: ['tomate'], batata: ['batata'],
    alface: ['alface'], cenoura: ['cenoura'], brocolis: ['brócolis', 'brocolis'],
    limao: ['limão'], manga: ['manga'], sabonete: ['sabonete'], 
    papel: ['papel', 'higiênico'], sacola: ['sacola'], 
    embalagem: ['embalagem', 'caixa']
};

let estoqueData = {
    arroz: { nome: 'Arroz', qty: '5 kg' },
    carne: { nome: 'Carne', qty: '2 kg' },
    acucar: { nome: 'Açúcar', qty: '1 pacote' }
};

let pendingEstoqueAdd = null;
const lastClickTime = {};
const DOUBLE_TAP_DELAY = 400;

productButtons.forEach(btn => {
    const product = btn.dataset.product;
    lastClickTime[product] = 0;
    
    btn.addEventListener('click', () => {
        const now = Date.now();
        const timeDiff = now - lastClickTime[product];
        
        if (timeDiff < DOUBLE_TAP_DELAY && timeDiff > 0) {
            falar(`${productData[product].nome}, R$ ${productData[product].preco.toFixed(2).replace('.', ',')}`);
            lastClickTime[product] = 0;
        } else {
            lastClickTime[product] = now;
            vendasRegistradas.push({
                produto: productData[product].nome,
                preco: productData[product].preco,
                data: new Date()
            });
            
            const totalHoje = vendasRegistradas.reduce((acc, v) => acc + v.preco, 0);
            const falarItem = productFalas[product];
            const registrado = product === 'marmita' ? 'registrada' : 'registrado';
            
            feedback.hidden = false;
            feedback.textContent = `✅ ${falarItem.charAt(0).toUpperCase() + falarItem.slice(1)} ${registrado}! Total hoje: R$ ${totalHoje.toFixed(2).replace('.', ',')}`;
            
            falar(`${falarItem} ${registrado}. Total hoje: R$ ${totalHoje.toFixed(2).replace('.', ',')}`);
            
            salvarDados();
            atualizarHistoricoVendas();
            atualizarMeta();
            
            setTimeout(() => {
                feedback.textContent = '';
                feedback.hidden = true;
            }, 4000);
        }
    });
});

const estoqueItems = document.querySelectorAll('.estoque-item');
const estoqueLastClick = {};

estoqueItems.forEach(item => {
    const itemId = item.dataset.item;
    estoqueLastClick[itemId] = 0;
    
    item.addEventListener('click', () => {
        const now = Date.now();
        const timeDiff = now - estoqueLastClick[itemId];
        
        if (timeDiff < DOUBLE_TAP_DELAY && timeDiff > 0) {
            const data = estoqueData[itemId];
            const isLowStock = item.classList.contains('low-stock');
            let msg = `${data.nome}, ${data.qty}`;
            if (isLowStock) msg += '. Atenção: estoque baixo!';
            falar(msg);
            estoqueLastClick[itemId] = 0;
        } else {
            estoqueLastClick[itemId] = now;
        }
    });
});

const voiceEstoqueBtn = document.getElementById('voiceEstoqueBtn');
const estoqueConfirmBox = document.getElementById('estoqueConfirmBox');
const estoqueConfirmText = document.getElementById('estoqueConfirmText');
const estoqueConfirmYes = document.getElementById('estoqueConfirmYes');
const estoqueConfirmNo = document.getElementById('estoqueConfirmNo');

function getIconForItem(itemName) {
    const nameLower = itemName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (let key in itemKeywords) {
        for (let keyword of itemKeywords[key]) {
            if (nameLower.includes(keyword)) {
                return estoqueIcons[key] || estoqueIcons.default;
            }
        }
    }
    return estoqueIcons.default;
}

function findClosestItem(texto) {
    const textoLower = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    
    for (let key in itemKeywords) {
        for (let keyword of itemKeywords[key]) {
            const keywordNorm = keyword.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            if (textoLower.includes(keywordNorm)) {
                return { id: key, nome: key.charAt(0).toUpperCase() + key.slice(1) };
            }
        }
    }
    
    const palavras = textoLower.split(/\s+/);
    for (let palavra of palavras) {
        for (let key in itemKeywords) {
            for (let keyword of itemKeywords[key]) {
                const keywordNorm = keyword.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                if (palavra.includes(keywordNorm) || keywordNorm.includes(palavra)) {
                    return { id: key, nome: key.charAt(0).toUpperCase() + key.slice(1) };
                }
            }
        }
    }
    return null;
}

function showEstoqueConfirm(itemId, itemNome) {
    const icon = getIconForItem(itemId);
    estoqueConfirmText.innerHTML = `${icon} Adicionar <strong>${itemNome}</strong> ao estoque?`;
    estoqueConfirmBox.hidden = false;
    pendingEstoqueAdd = itemId;
    falar(`Deseja adicionar ${itemNome} ao estoque?`);
}

function addEstoqueItem(itemId, itemNome) {
    const icon = getIconForItem(itemId);
    const estoqueList = document.getElementById('estoqueList');
    
    const novoItem = document.createElement('li');
    novoItem.className = 'estoque-item';
    novoItem.dataset.item = itemId;
    novoItem.innerHTML = `
        <span class="item-icon">${icon}</span>
        <span class="item-name">${itemNome}</span>
        <span class="item-qty">0</span>
    `;
    
    estoqueList.appendChild(novoItem);
    
    estoqueData[itemId] = { nome: itemNome, qty: '0' };
    
    estoqueLastClick[itemId] = 0;
    novoItem.addEventListener('click', () => {
        const now = Date.now();
        const timeDiff = now - estoqueLastClick[itemId];
        if (timeDiff < DOUBLE_TAP_DELAY && timeDiff > 0) {
            const data = estoqueData[itemId];
            const isLowStock = novoItem.classList.contains('low-stock');
            let msg = `${data.nome}, ${data.qty}`;
            if (isLowStock) msg += '. Atenção: estoque baixo!';
            falar(msg);
            estoqueLastClick[itemId] = 0;
        } else {
            estoqueLastClick[itemId] = now;
        }
    });
    
    falar(`${itemNome} adicionado ao estoque. ${icon}`);
}

estoqueConfirmYes.addEventListener('click', () => {
    if (pendingEstoqueAdd) {
        const itemNome = pendingEstoqueAdd.charAt(0).toUpperCase() + pendingEstoqueAdd.slice(1);
        addEstoqueItem(pendingEstoqueAdd, itemNome);
        estoqueConfirmBox.hidden = true;
        pendingEstoqueAdd = null;
    }
});

estoqueConfirmNo.addEventListener('click', () => {
    estoqueConfirmBox.hidden = true;
    falar('Ok, item não adicionado.');
    pendingEstoqueAdd = null;
});

let recognitionTimeout = null;

function iniciarReconhecimentoVoz(botao, callback) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        falar('Seu celular não suporta comando de voz. Tente usar o Chrome ou Safari.');
        return null;
    }
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;
    recognition.serviceURI = 'default';
    
    botao.innerHTML = '<span>🎤</span><span>Ouvindo... (aguarde)</span>';
    
    recognition.onstart = () => {
        botao.innerHTML = '<span>🎤</span><span>Ouvindo... Fale agora!</span>';
        
        if (recognitionTimeout) clearTimeout(recognitionTimeout);
        recognitionTimeout = setTimeout(() => {
            recognition.stop();
            falar('Tempo esgotado. Tente falar mais rápido.');
            botao.innerHTML = '<span>🎤</span><span>Fale o que vendeu ou gastou</span>';
        }, 6000);
    };
    
    recognition.onresult = (event) => {
        if (recognitionTimeout) clearTimeout(recognitionTimeout);
        callback(event.results[0][0].transcript);
    };
    
    recognition.onerror = (event) => {
        if (recognitionTimeout) clearTimeout(recognitionTimeout);
        console.log('Erro de reconhecimento:', event.error);
        
        if (event.error === 'not-allowed') {
            falar('Microfone bloqueado. Permita o acesso nas configurações do navegador.');
        } else if (event.error === 'no-speech') {
            falar('Nenhuma fala detectada. Tente novamente falando mais alto.');
        } else if (event.error === 'network') {
            falar('Erro de rede. Verifique sua conexão.');
        } else {
            falar('Não consegui entender. Tente novamente.');
        }
        
        botao.innerHTML = '<span>🎤</span><span>Fale o que vendeu ou gastou</span>';
    };
    
    recognition.onend = () => {
        if (recognitionTimeout) clearTimeout(recognitionTimeout);
    };
    
    try {
        recognition.start();
        return recognition;
    } catch (e) {
        console.log('Erro ao iniciar:', e);
        falar('Erro ao acessar microfone. Verifique as permissões.');
        botao.innerHTML = '<span>🎤</span><span>Fale o que vendeu ou gastou</span>';
        return null;
    }
}

voiceEstoqueBtn.addEventListener('click', () => {
    const botaoOriginal = voiceEstoqueBtn.innerHTML;
    iniciarReconhecimentoVoz(voiceEstoqueBtn, (transcript) => {
        voiceEstoqueBtn.innerHTML = '<span>🎤</span><span>Adicionar item por voz</span>';
        const resultado = findClosestItem(transcript);
        
        if (resultado) {
            showEstoqueConfirm(resultado.id, resultado.nome);
        } else {
            falar('Não entendi o item. Tente dizer, por exemplo: adicione arroz, ou adicione cenoura.');
        }
    });
});

function atualizarFinancas() {
    const vendasTotal = vendasRegistradas.reduce((acc, v) => acc + v.preco, 0);
    const despesasTotal = despesasRegistradas.reduce((acc, d) => acc + d.valor, 0);
    const saldo = vendasTotal - despesasTotal;
    
    document.getElementById('vendasTotal').textContent = `R$ ${vendasTotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('despesasTotal').textContent = `R$ ${despesasTotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('saldoTotal').textContent = `R$ ${saldo.toFixed(2).replace('.', ',')}`;
    
    const saldoCard = document.querySelector('.saldo-card');
    if (saldo >= 0) {
        saldoCard.style.borderColor = '#2e7d32';
        document.getElementById('saldoTotal').style.color = '#2e7d32';
    } else {
        saldoCard.style.borderColor = '#c62828';
        document.getElementById('saldoTotal').style.color = '#c62828';
    }
    
    const listaDespesas = document.getElementById('despesasList');
    listaDespesas.innerHTML = '';
    despesasRegistradas.forEach(d => {
        const li = document.createElement('li');
        li.className = 'despesa-item';
        li.innerHTML = `<span>${d.descricao}</span><span>R$ ${d.valor.toFixed(2).replace('.', ',')}</span>`;
        listaDespesas.appendChild(li);
    });
    
    atualizarHistoricoVendas();
}

function atualizarHistoricoVendas() {
    const historicoList = document.getElementById('historicoVendasList');
    historicoList.innerHTML = '';
    
    if (vendasRegistradas.length === 0) {
        historicoList.innerHTML = '<li style="text-align:center;padding:20px;color:#616161;">Nenhuma venda registrada ainda</li>';
        return;
    }
    
    vendasRegistradas.slice().reverse().forEach(v => {
        const li = document.createElement('li');
        li.className = 'historico-item';
        const hora = v.data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        li.innerHTML = `<span>${hora} - ${v.produto}</span><span>R$ ${v.preco.toFixed(2).replace('.', ',')}</span>`;
        historicoList.appendChild(li);
    });
}

const addDespesaBtn = document.getElementById('addDespesaBtn');
addDespesaBtn.addEventListener('click', () => {
    const descInput = document.getElementById('despesaDesc');
    const valorInput = document.getElementById('despesaValor');
    
    const desc = descInput.value.trim();
    const valor = parseFloat(valorInput.value);
    
    if (desc && !isNaN(valor) && valor > 0) {
        despesasRegistradas.push({ descricao: desc, valor: valor });
        descInput.value = '';
        valorInput.value = '';
        salvarDados();
        atualizarFinancas();
        falar(`Despesa de ${desc}, R$ ${valor.toFixed(2).replace('.', ',')} registrada.`);
    } else {
        falar('Preencha a descrição e o valor da despesa.');
    }
});

const limparVendasBtn = document.getElementById('limparVendasBtn');
limparVendasBtn.addEventListener('click', () => {
    if (confirm('Tem certeza que deseja limpar todas as vendas de hoje?')) {
        vendasRegistradas = [];
        salvarDados();
        atualizarFinancas();
        atualizarMeta();
        falar('Vendas de hoje foram limpas.');
    }
});

const financaCards = document.querySelectorAll('.financa-card');
const financaLastClick = {};

financaCards.forEach(card => {
    const financaId = card.dataset.financa;
    financaLastClick[financaId] = 0;
    
    card.addEventListener('click', () => {
        const now = Date.now();
        const timeDiff = now - financaLastClick[financaId];
        
        if (timeDiff < DOUBLE_TAP_DELAY && timeDiff > 0) {
            if (financaId === 'vendas') {
                const total = vendasRegistradas.reduce((acc, v) => acc + v.preco, 0);
                const qtd = vendasRegistradas.length;
                if (qtd === 0) {
                    falar('Nenhuma venda registrada hoje.');
                } else {
                    const contagem = {};
                    vendasRegistradas.forEach(v => {
                        contagem[v.produto] = (contagem[v.produto] || 0) + 1;
                    });
                    let msg = `Vendas de hoje: `;
                    for (let prod in contagem) {
                        msg += `${contagem[prod]} ${prod}, `;
                    }
                    msg += `total: R$ ${total.toFixed(2).replace('.', ',')}`;
                    falar(msg);
                }
            } else if (financaId === 'despesas') {
                const total = despesasRegistradas.reduce((acc, d) => acc + d.valor, 0);
                if (despesasRegistradas.length === 0) {
                    falar('Nenhuma despesa registrada.');
                } else {
                    let msg = `Despesas: `;
                    despesasRegistradas.forEach(d => {
                        msg += `${d.descricao}, R$ ${d.valor.toFixed(2).replace('.', ',')}. `;
                    });
                    msg += `Total: R$ ${total.toFixed(2).replace('.', ',')}`;
                    falar(msg);
                }
            } else if (financaId === 'saldo') {
                const vendasTotal = vendasRegistradas.reduce((acc, v) => acc + v.preco, 0);
                const despesasTotal = despesasRegistradas.reduce((acc, d) => acc + d.valor, 0);
                const saldo = vendasTotal - despesasTotal;
                if (saldo >= 0) {
                    falar(`Seu lucro é R$ ${saldo.toFixed(2).replace('.', ',')}. Continue assim!`);
                } else {
                    falar(`Atenção! Você está com prejuízo de R$ ${Math.abs(saldo).toFixed(2).replace('.', ',')}.`);
                }
            }
            financaLastClick[financaId] = 0;
        } else {
            financaLastClick[financaId] = now;
        }
    });
});

const infoCalcBtn = document.getElementById('infoCalcBtn');
infoCalcBtn.addEventListener('click', () => {
    falar('Vendas menos despesas é igual ao seu lucro. Se as vendas forem maiores que as despesas, você lucrou. Se forem menores, houve prejuízo.');
});

const shareLastClick = { cardapio: 0 };

shareWhatsAppBtn.addEventListener('click', () => {
    const now = Date.now();
    const timeDiff = now - shareLastClick.cardapio;
    
    if (timeDiff < DOUBLE_TAP_DELAY && timeDiff > 0) {
        let msg = 'Cardápio: ';
        for (let prod in productData) {
            msg += `${productData[prod].nome} R$ ${productData[prod].preco.toFixed(2).replace('.', ',')}, `;
        }
        msg += 'Toque uma vez para enviar pelo WhatsApp.';
        falar(msg);
        shareLastClick.cardapio = 0;
    } else {
        shareLastClick.cardapio = now;
        let cardapio = '📋 Cardápio do Dia\n\n';
        for (let prod in productData) {
            cardapio += `${productData[prod].nome} - R$ ${productData[prod].preco.toFixed(2).replace('.', ',')}\n`;
        }
        cardapio += '\nFaça seu pedido! 😊';
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(cardapio)}`;
        window.open(whatsappUrl, '_blank');
    }
});

voiceBtn.addEventListener('click', () => {
    iniciarReconhecimentoVoz(voiceBtn, (transcript) => {
        voiceBtn.innerHTML = '<span>🎤</span><span>Fale o que vendeu ou gastou</span>';
        processarComandoVoz(transcript);
    });
});

function processarComandoVoz(texto) {
    const textoLower = texto.toLowerCase();
    
    if (textoLower.includes('gastei') || textoLower.includes('despesa')) {
        const valorMatch = textoLower.match(/(\d+(?:,\d+)?)/);
        const valor = valorMatch ? parseFloat(valorMatch[1].replace(',', '.')) : 0;
        
        let descricao = '';
        
        if (textoLower.includes('carne')) descricao = 'Carne';
        else if (textoLower.includes('arroz')) descricao = 'Arroz';
        else if (textoLower.includes('açúcar') || textoLower.includes('acucar')) descricao = 'Açúcar';
        else if (textoLower.includes('aluguel')) descricao = 'Aluguel';
        else if (textoLower.includes('transporte')) descricao = 'Transporte';
        else if (textoLower.includes('gás') || textoLower.includes('gas')) descricao = 'Gás';
        else if (textoLower.includes('luz')) descricao = 'Luz';
        else if (textoLower.includes('água') || textoLower.includes('agua')) descricao = 'Água';
        else if (textoLower.includes('feira')) descricao = 'Feira';
        else if (textoLower.includes('sacola')) descricao = 'Sacolas';
        else if (textoLower.includes('embalagem')) descricao = 'Embalagens';
        else {
            const semValor = textoLower.replace(/gastei|despesa|reais|real|r\$|\d+|,|\./g, '').trim();
            descricao = semValor.charAt(0).toUpperCase() + semValor.slice(1) || 'Outros';
        }
        
        if (valor > 0) {
            despesasRegistradas.push({ descricao: descricao, valor: valor });
            salvarDados();
            atualizarFinancas();
            falar(`Despesa de ${descricao}, R$ ${valor.toFixed(2).replace('.', ',')} registrada.`);
        } else {
            falar('Não entendi o valor. Diga, por exemplo: gastei 10 reais com carne.');
        }
        return;
    }
    
    if (textoLower.includes('marmita')) {
        const match = textoLower.match(/(\d+)/);
        const qtd = match ? parseInt(match[1]) : 1;
        for (let i = 0; i < qtd; i++) {
            vendasRegistradas.push({ produto: 'Marmita', preco: 12.00, data: new Date() });
        }
        const msg = qtd === 1 ? 'Uma marmita registrada.' : `${qtd} marmitas registradas.`;
        falar(msg);
        salvarDados();
        atualizarHistoricoVendas();
        atualizarMeta();
    } else if (textoLower.includes('suco')) {
        const match = textoLower.match(/(\d+)/);
        const qtd = match ? parseInt(match[1]) : 1;
        for (let i = 0; i < qtd; i++) {
            vendasRegistradas.push({ produto: 'Suco', preco: 5.00, data: new Date() });
        }
        const msg = qtd === 1 ? 'Um suco registrado.' : `${qtd} sucos registrados.`;
        falar(msg);
        salvarDados();
        atualizarHistoricoVendas();
        atualizarMeta();
    } else if (textoLower.includes('doce')) {
        const match = textoLower.match(/(\d+)/);
        const qtd = match ? parseInt(match[1]) : 1;
        for (let i = 0; i < qtd; i++) {
            vendasRegistradas.push({ produto: 'Doce', preco: 3.00, data: new Date() });
        }
        const msg = qtd === 1 ? 'Um doce registrado.' : `${qtd} doces registrados.`;
        falar(msg);
        salvarDados();
        atualizarHistoricoVendas();
        atualizarMeta();
    } else {
        falar('Não entendi. Diga o que vendeu, ou diga gastei X com Y para registrar despesa.');
    }
}

function falar(texto) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(texto);
        utterance.lang = 'pt-BR';
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
    }
}

function atualizarMeta() {
    const meta = parseFloat(document.getElementById('metaDiaria').value) || 100;
    const vendasTotal = vendasRegistradas.reduce((acc, v) => acc + v.preco, 0);
    const percentual = Math.min((vendasTotal / meta) * 100, 100);
    
    const progressBar = document.getElementById('metaProgressBar');
    const progressText = document.getElementById('metaProgressText');
    
    progressBar.style.setProperty('--progress', `${percentual}%`);
    progressText.textContent = `${Math.round(percentual)}% da meta`;
    
    if (percentual >= 100) {
        progressText.textContent = '🎉 Meta alcançada!';
        progressBar.style.setProperty('background-color', '#2e7d32');
    } else {
        progressBar.style.setProperty('background-color', '#e0e0e0');
    }
}

document.getElementById('metaDiaria').addEventListener('change', atualizarMeta);

function atualizarRelatorio() {
    const vendasTotal = vendasRegistradas.reduce((acc, v) => acc + v.preco, 0);
    const despesasTotal = despesasRegistradas.reduce((acc, d) => acc + d.valor, 0);
    const lucro = vendasTotal - despesasTotal;
    
    document.getElementById('resumoVendas').textContent = `R$ ${vendasTotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('resumoDespesas').textContent = `R$ ${despesasTotal.toFixed(2).replace('.', ',')}`;
    document.getElementById('resumoLucro').textContent = `R$ ${lucro.toFixed(2).replace('.', ',')}`;
    
    const rankingList = document.getElementById('produtosMaisVendidos');
    rankingList.innerHTML = '';
    
    const contagem = {};
    vendasRegistradas.forEach(v => {
        contagem[v.produto] = (contagem[v.produto] || 0) + 1;
    });
    
    const ordenados = Object.entries(contagem).sort((a, b) => b[1] - a[1]);
    
    ordenados.forEach(([produto, qtd], index) => {
        const li = document.createElement('li');
        li.className = 'produto-ranking';
        const medalhas = ['🥇', '🥈', '🥉'];
        const pos = medalhas[index] || `${index + 1}º`;
        li.innerHTML = `<span class="ranking-pos">${pos}</span><span>${produto}</span><strong>${qtd}x</strong>`;
        rankingList.appendChild(li);
    });
    
    if (ordenados.length === 0) {
        rankingList.innerHTML = '<li style="text-align:center;padding:20px;color:#616161;">Nenhuma venda registrada ainda</li>';
    }
    
    atualizarMeta();
}

const ouvirResumoBtn = document.getElementById('ouvirResumoBtn');
const exportarJsonBtn = document.getElementById('exportarJsonBtn');

exportarJsonBtn.addEventListener('click', () => {
    window.baixarVendasJson();
});

ouvirResumoBtn.addEventListener('click', () => {
    const vendasTotal = vendasRegistradas.reduce((acc, v) => acc + v.preco, 0);
    const despesasTotal = despesasRegistradas.reduce((acc, d) => acc + d.valor, 0);
    const lucro = vendasTotal - despesasTotal;
    
    let msg = `Resumo de hoje: Você vendeu R$ ${vendasTotal.toFixed(2).replace('.', ',')}. Teve despesas de R$ ${despesasTotal.toFixed(2).replace('.', ',')}. `;
    
    if (lucro >= 0) {
        msg += `Seu lucro foi de R$ ${lucro.toFixed(2).replace('.', ',')}.`;
    } else {
        msg += `Você teve prejuízo de R$ ${Math.abs(lucro).toFixed(2).replace('.', ',')}.`;
    }
    
    falar(msg);
});

const dicas = {
    vendas: [
        'Saia sempre com sorriso no rosto! Clientes sentem quando você é simpático.',
        'Ofereça um produto complementar. Quem compra marmita pode querer um suco.',
        'Peça para o cliente voltar sempre! Isso cria um laço de confiança.',
        'Mantenha seus produtos bem презентáveis. A aparência vende!',
        'Horário de pico? Chegue mais cedo para atender todo mundo.'
    ],
    financas: [
        'Separe uma parte do lucro para guardar. Mesmo que seja pouco!',
        'Anote tudo que gasta. Assim você sabe para onde vai seu dinheiro.',
        'Compre ingredientes no atacadão. Sai mais barato!',
        'Não misture o dinheiro do negócio com o da casa. Separe tudo!',
        'Se puder, reinvesta parte do lucro para crescer mais.'
    ],
    cliente: [
        'Lembre do nome dos clientes fiéis. Isso faz diferença!',
        'Pergunte sempre: está bom? Posso melhorar em algo?',
        'Entregue no prazo combinado. Confiança se constrói assim.',
        'Um brinde pequeno pode criar um cliente para sempre.',
        'Ouça as reclamações com calma. Elas ajudam você a melhorar.'
    ],
    marketing: [
        'Tire fotos bonitas dos seus produtos e poste no WhatsApp!',
        'Peça para clientes indicarem você para amigos e familiares.',
        'Faça um cardápio bonito e mande para quem te pergunta.',
        'Participe de eventos da comunidade. É uma boa para divulgar.',
        'Tenha uma frase de efeito. Algo que as pessoas lembrem de você.'
    ]
};

let categoriaAtual = 'vendas';
let indiceDica = 0;

function mostrarDica() {
    const dicasAtuais = dicas[categoriaAtual];
    const dica = dicasAtuais[indiceDica % dicasAtuais.length];
    document.getElementById('dicaTexto').textContent = dica;
}

document.getElementById('proximaDicaBtn').addEventListener('click', () => {
    indiceDica++;
    mostrarDica();
});

document.querySelectorAll('.categoria-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.categoria-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        categoriaAtual = btn.dataset.cat;
        indiceDica = 0;
        mostrarDica();
        const nomeCat = { vendas: 'vendas', financas: 'finanças', cliente: 'atendimento ao cliente', marketing: 'marketing' };
        falar(`Dica de ${nomeCat[categoriaAtual]}: ${dicas[categoriaAtual][0]}`);
    });
});

mostrarDica();

const voiceCardapioBtn = document.getElementById('voiceCardapioBtn');
const cardapioConfirmBox = document.getElementById('cardapioConfirmBox');
const cardapioConfirmText = document.getElementById('cardapioConfirmText');
const cardapioConfirmYes = document.getElementById('cardapioConfirmYes');
const cardapioConfirmNo = document.getElementById('cardapioConfirmNo');

let pendingCardapioAction = null;

voiceCardapioBtn.addEventListener('click', () => {
    iniciarReconhecimentoVoz(voiceCardapioBtn, (transcript) => {
        voiceCardapioBtn.innerHTML = '<span>🎤</span><span>Editar cardápio por voz</span>';
        processarComandoCardapio(transcript);
    });
});

function processarComandoCardapio(texto) {
    const textoLower = texto.toLowerCase();
    
    if (textoLower.includes('novo') || textoLower.includes('adicionar') && textoLower.includes('produto')) {
        const nomeMatch = textoLower.match(/produto\s+(\w+)/) || textoLower.match(/para\s+(\w+)/);
        const precoMatch = textoLower.match(/(\d+(?:,\d+)?)\s*(?:reais?|r\$)/);
        
        if (nomeMatch && precoMatch) {
            const nome = nomeMatch[1].charAt(0).toUpperCase() + nomeMatch[1].slice(1);
            const preco = parseFloat(precoMatch[1].replace(',', '.'));
            pendingCardapioAction = { tipo: 'novo', nome, preco };
            cardapioConfirmText.innerHTML = `➕ Adicionar <strong>${nome}</strong> por R$ ${preco.toFixed(2).replace('.', ',')}?`;
            cardapioConfirmBox.hidden = false;
            falar(`Deseja adicionar ${nome} por R$ ${preco.toFixed(2).replace('.', ',')} ao cardápio?`);
        } else {
            falar('Não entendi. Diga: adicionar produto feijão por 8 reais.');
        }
    } else if (textoLower.includes('preço') || textoLower.includes('valor') || textoLower.includes('mudar') || textoLower.includes('alterar') || textoLower.includes('trocar')) {
        let produtoAlvo = null;
        let novoPreco = null;
        
        for (let prod in productData) {
            if (textoLower.includes(prod) || textoLower.includes(productData[prod].nome.toLowerCase())) {
                produtoAlvo = prod;
                break;
            }
        }
        
        const precoMatch = textoLower.match(/(\d+(?:,\d+)?)\s*(?:reais?|r\$)?\s*(?:reais?)?$/);
        if (precoMatch) novoPreco = parseFloat(precoMatch[1].replace(',', '.'));
        
        if (produtoAlvo && novoPreco) {
            productData[produtoAlvo].preco = novoPreco;
            atualizarCardapioLista();
            falar(`${productData[produtoAlvo].nome} agora custa R$ ${novoPreco.toFixed(2).replace('.', ',')}.`);
        } else if (produtoAlvo) {
            falar(`${productData[produtoAlvo].nome} custa R$ ${productData[produtoAlvo].preco.toFixed(2).replace('.', ',')}.`);
        } else {
            falar('Diga qual produto e o novo preço. Exemplo: marmita para 15 reais.');
        }
    } else if (textoLower.includes('remover') || textoLower.includes('tirar') || textoLower.includes('excluir')) {
        let produtoAlvo = null;
        
        for (let prod in productData) {
            if (textoLower.includes(prod) || textoLower.includes(productData[prod].nome.toLowerCase())) {
                produtoAlvo = prod;
                break;
            }
        }
        
        if (produtoAlvo) {
            pendingCardapioAction = { tipo: 'remover', produto: produtoAlvo };
            cardapioConfirmText.innerHTML = `❌ Remover <strong>${productData[produtoAlvo].nome}</strong> do cardápio?`;
            cardapioConfirmBox.hidden = false;
            falar(`Deseja remover ${productData[produtoAlvo].nome} do cardápio?`);
        } else {
            falar('Diga qual produto remover. Exemplo: remover suco.');
        }
    } else if (textoLower.includes('cardápio') || textoLower.includes('cardapio') || textoLower.includes('ver')) {
        let msg = 'Cardápio atual: ';
        for (let prod in productData) {
            msg += `${productData[prod].nome} R$ ${productData[prod].preco.toFixed(2).replace('.', ',')}, `;
        }
        falar(msg);
    } else {
        falar('Diga: produto X por Y reais para adicionar, X para Y reais para mudar preço, ou remover X.');
    }
}

function atualizarCardapioLista() {
    const cardapioList = document.getElementById('cardapioList');
    cardapioList.innerHTML = '';
    
    for (let prod in productData) {
        const item = document.createElement('div');
        item.className = 'cardapio-item';
        item.innerHTML = `<span>${productData[prod].nome}</span><span class="cardapio-price">R$ ${productData[prod].preco.toFixed(2).replace('.', ',')}</span>`;
        cardapioList.appendChild(item);
    }
}

cardapioConfirmYes.addEventListener('click', () => {
    if (pendingCardapioAction) {
        if (pendingCardapioAction.tipo === 'novo') {
            const novoId = pendingCardapioAction.nome.toLowerCase().replace('ã', 'a');
            productData[novoId] = { nome: pendingCardapioAction.nome, preco: pendingCardapioAction.preco };
            atualizarCardapioLista();
            falar(`${pendingCardapioAction.nome} adicionado ao cardápio por R$ ${pendingCardapioAction.preco.toFixed(2).replace('.', ',')}.`);
        } else if (pendingCardapioAction.tipo === 'remover') {
            delete productData[pendingCardapioAction.produto];
            atualizarCardapioLista();
            falar(`${pendingCardapioAction.produto.charAt(0).toUpperCase() + pendingCardapioAction.produto.slice(1)} removido do cardápio.`);
        }
        cardapioConfirmBox.hidden = true;
        pendingCardapioAction = null;
    }
});

cardapioConfirmNo.addEventListener('click', () => {
    cardapioConfirmBox.hidden = true;
    falar('Ok, ação cancelada.');
    pendingCardapioAction = null;
});

window.baixarVendasJson = function() {
    const dados = gerarJson();
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vendas.json';
    a.click();
    URL.revokeObjectURL(url);
    falar('Arquivo vendas.json baixado com sucesso!');
};

console.log('%c📋 Empreeende + - Sistema de Gestão', 'font-size:20px;font-weight:bold;color:#2e7d32;');
console.log('%cPara exportar vendas.json, digite: baixarVendasJson()', 'font-size:12px;color:#666;');
