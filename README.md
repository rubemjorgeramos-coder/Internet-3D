# Internet-3D
# Como Funciona o Site — Internet 3D

Documentação completa do projeto **Como Funciona a Internet** (visualização 3D educativa).

---

## 1. Visão geral

Este site ensina, de forma visual e interativa, o caminho que um pedido HTTP/HTTPS percorre na internet:

1. Utilizador digita o URL  
2. Resolução DNS  
3. Three-way handshake TCP  
4. Handshake TLS (HTTPS)  
5. Pedido HTTP GET  
6. Resposta do servidor  
7. Renderização no browser  

A parte central é uma **cena 3D** feita com **Three.js**, onde um “pacote” se move entre Cliente → DNS → Router → Servidor conforme o utilizador avança nos passos.

---

## 2. Estrutura de ficheiros

```
internet-3d/
├── index.html          → Estrutura HTML + secções do site
├── css/
│   └── styles.css      → Todo o design (cores, layout, responsivo)
├── js/
│   ├── main.js         → Controlo da interface e dos passos
│   └── scene.js        → Cena 3D com Three.js (o núcleo técnico)
├── assets/             → Pasta reservada para imagens/ícones futuros
└── COMO-FUNCIONA.md    → Este ficheiro
```

---

## 3. Tecnologias usadas

| Tecnologia       | Função                                      |
|------------------|---------------------------------------------|
| HTML5            | Estrutura das páginas e secções             |
| CSS3             | Layout, tema escuro, animações suaves       |
| JavaScript (ES Modules) | Lógica da interface e da cena 3D     |
| Three.js (v0.160)| Renderização 3D, objetos, luzes, animação   |
| OrbitControls    | Permitir rodar e aproximar a câmara         |
| Font Awesome 6   | Ícones reais (sem emojis)                   |
| Google Fonts     | Inter + JetBrains Mono                      |

O Three.js é carregado via CDN com **Import Maps**, por isso o site precisa de ser servido por um servidor HTTP (não abrir o ficheiro diretamente em alguns browsers).

---

## 4. Como executar o site

### Opção recomendada (servidor local)

```bash
cd internet-3d
python3 -m http.server 8080
```

Depois abre no browser: `http://localhost:8080`

### Alternativa com Node.js

```bash
npx serve .
```

### Porquê precisa de servidor?

O ficheiro `scene.js` usa:

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
```

Browsers bloqueiam módulos ES quando o ficheiro é aberto com `file://`. Um servidor HTTP resolve isto.

---

## 5. Como funciona a interface (`main.js`)

### Responsabilidades

- Controlar os botões “Anterior / Seguinte”
- Atualizar o painel de informação do pacote (origem, destino, protocolo, conteúdo)
- Marcar o passo ativo na lista
- Comunicar com a cena 3D
- Menu mobile e navegação ativa ao scroll

### Dados de cada passo

```js
const stepsData = [
  {
    origin: 'Browser (utilizador)',
    dest: '—',
    proto: '—',
    content: 'URL: https://exemplo.com'
  },
  // ... mais 6 passos
];
```

Cada vez que o utilizador muda de passo, a função `setStep(index)`:

1. Atualiza as classes CSS dos botões  
2. Preenche o painel de informação  
3. Chama a cena 3D:

```js
if (window.Internet3D && typeof window.Internet3D.setStep === 'function') {
  window.Internet3D.setStep(currentStep);
}
```

### Comunicação entre ficheiros

`main.js` e `scene.js` comunicam através de um objeto global:

```js
// Em scene.js (no final)
window.Internet3D = {
  setStep
};

// Em main.js
window.Internet3D.setStep(currentStep);
```

Também existe um evento personalizado para esconder o loader:

```js
window.dispatchEvent(new Event('Internet3DReady'));
```

---

## 6. Como funciona a cena 3D (`scene.js`)

Este é o ficheiro mais complexo. Vamos por partes.

### 6.1 Inicialização básica do Three.js

```js
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x070b12, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070b12, 0.035);

const camera = new THREE.Pe
... 
