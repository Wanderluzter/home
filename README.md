# Hearth (projeto Home)

App de gestão da casa para uma família (pessoas e pets). Tudo num lugar só: quem mora aqui, o que precisa ser feito, o que vence, o que falta comprar e o que está na agenda. Um assistente de IA, o Butler, age dentro de cada módulo.

## O que tem

- Perfis de adultos, crianças, convidados e pets, com ícone e cor
- Tarefas com recorrência, pontos de esforço e relatório de balanço entre adultos
- Calendário de 10 dias com eventos e vencimentos de contas
- Lista de compras compartilhada, por categoria
- Contas e cofre de documentos: foto da conta, leitura pela IA, confirmação e registro
- Dispositivos inteligentes (luz, termostato, fechadura, tomada, caixa de som, câmera, sensor)
- Planta da casa: blocos de cômodos e corredores que se arrastam e se esticam, com nome, móveis, janelas por parede e dispositivos
- Butler com ferramentas: cria e conclui tarefas, mexe nas compras e na agenda, controla dispositivos e marca contas como pagas
- Contas de criança não veem contas nem documentos, nem na tela nem nas ferramentas do Butler

## Arquivos

- `hearth-app.jsx`: o app inteiro, um componente React (`HearthApp`) como export padrão
- `index.html`, `src/main.jsx`, `src/storage.js`, `src/index.css`: a casca Vite que renderiza o app fora do Claude
- `vite.config.js`, `vercel.json`, `package.json`: build e publicação
- `README.md`: este arquivo

## Como rodar

### No Claude (como foi escrito)

Cole o conteúdo de `hearth-app.jsx` em um artifact React. O app usa `window.storage` para guardar os dados e chama a API do Claude sem chave, as duas coisas disponíveis lá.

### Na Vercel ou no seu computador

O repositório já tem o projeto Vite pronto (`index.html`, `src/`, `vite.config.js`, `vercel.json`):

```
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # gera a pasta dist, que é o que a Vercel publica
```

Na Vercel, o `vercel.json` já diz o framework (Vite), o comando de build e a pasta `dist`. Os dados ficam no localStorage do navegador de quem abre, então cada visitante vê a casa de exemplo e mexe só na sua cópia.

O Butler e a leitura de contas por foto não funcionam aqui, porque chamam a API do Claude direto do navegador sem chave (veja o passo 5 abaixo).

### Fora do Claude, montando do zero

O app depende de React, Tailwind e `lucide-react`, e de duas peças que só existem dentro do Claude. Você precisa fornecê-las:

1. Crie um projeto e instale as dependências:

```
npm create vite@latest hearth -- --template react
cd hearth
npm install lucide-react tailwindcss @tailwindcss/vite
```

2. Em `vite.config.js`, adicione o plugin `tailwindcss()` de `@tailwindcss/vite`. Em `src/index.css`, coloque `@import "tailwindcss";`.

3. Copie `hearth-app.jsx` para `src/` e renderize `HearthApp` em `src/main.jsx`.

4. Defina `window.storage` antes de renderizar. Uma versão simples com localStorage:

```js
window.storage = {
  get: async (k) => {
    const v = localStorage.getItem(k);
    if (v === null) throw new Error("not found");
    return { value: v };
  },
  set: async (k, v) => { localStorage.setItem(k, v); },
};
```

5. A função `callClaude` chama `https://api.anthropic.com/v1/messages` direto do navegador, sem chave. Troque a URL por um endpoint seu (um proxy no backend) que guarde a chave da API. Sem isso, o Butler e a leitura de contas por foto não funcionam.

## Limites desta versão

É uma demonstração no navegador. Não há login, sincronização entre aparelhos nem banco de dados: o seletor "Viewing as" simula quem está usando para testar os papéis. A arquitetura completa (Supabase, RLS, backend, modelo próprio) está descrita em `hearth-app-spec.md`.
