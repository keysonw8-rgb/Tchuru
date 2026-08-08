# nVampeta

Extensão de **personalização visual** para navegadores baseados em Chromium. Aplica
efeitos visuais e sonoros nas páginas — pensada para pregar peças (de forma inofensiva)
em amigos.

> ⚠️ Uso recreativo. Instale apenas em dispositivos onde você tem permissão.

## Funcionalidades

- **Rotação lenta** — a página vai inclinando devagar (0,02°/s).
- **Blur aleatório** — uma pequena parte dos parágrafos fica levemente desfocada.
- **Áudio ao clicar** — toca um som curto ao clicar na página (limitado por intervalo).
- **Delay fake de "carregando"** — overlay com spinner por 5s de vez em quando.
- **Scroll bêbado** — pequenos saltos aleatórios no scroll.
- **Nome em tudo** — substitui aleatoriamente algumas palavras por um nome configurável.
- **Troca de imagens** — substitui as imagens do site por imagens incluídas no pacote.

Todas as funções podem ser ligadas/desligadas e ajustadas na página de opções.

## Privacidade

- ✅ Não coleta informações pessoais
- ✅ Não acessa histórico de navegação
- ✅ Não rastreia atividade online
- ✅ Não coleta dados de formulários
- ✅ Não acessa cookies ou dados de sessão
- ✅ Não transmite nada para servidores externos
- ✅ Não usa analytics ou tracking

Todas as configurações ficam **armazenadas localmente** (`chrome.storage.local`). Imagens
e áudio estão **incluídos no pacote** — nenhum código remoto é carregado. Detalhes em
[PRIVACY.md](PRIVACY.md).

## Instalação (modo desenvolvedor)

1. Acesse `chrome://extensions`.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta do projeto.

A extensão **não tem ícone** na barra. Para configurar, vá em
**Detalhes → Opções da extensão**.

## Configuração

Na página de opções é possível:

- Ligar/desligar cada função individualmente e a extensão como um todo (kill switch).
- Ajustar a **intensidade do caos** (0–100).
- Definir o **nome** usado na substituição de palavras.
- Definir o **intervalo do áudio** em minutos (0 = toca a cada clique).

Ao alterar qualquer opção, as abas abertas recarregam para aplicar as mudanças.

## Estrutura

```
manifest.json     Manifest V3 (sem action = sem ícone na barra)
content.js        Lógica dos efeitos + MutationObserver
options.html      Página de configuração
options.js        Leitura/gravação em chrome.storage.local
imgs/             Imagens usadas na substituição
Audio.mp3         Som reproduzido ao clicar
PRIVACY.md        Política de privacidade
```
