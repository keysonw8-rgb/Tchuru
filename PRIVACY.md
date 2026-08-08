# Política de Privacidade — nVampeta

**Última atualização:** 07/08/2026

Esta política descreve como a extensão **nVampeta** trata os dados do utilizador.

## Resumo

A extensão **não recolhe, não armazena remotamente e não transmite** qualquer dado
pessoal ou de navegação. Todo o processamento acontece **localmente** no navegador do
utilizador.

## O que a extensão NÃO faz

- ❌ Não recolhe informações de identificação pessoal (nome, e-mail, endereço, etc.)
- ❌ Não acede ao histórico de navegação
- ❌ Não rastreia a atividade online do utilizador
- ❌ Não recolhe dados de formulários
- ❌ Não acede a cookies nem a dados de sessão
- ❌ Não transmite qualquer informação para servidores externos
- ❌ Não utiliza ferramentas de análise (analytics) ou de tracking

## Dados e armazenamento local

A extensão utiliza a API `chrome.storage.local` apenas para guardar, no próprio
dispositivo do utilizador, as suas **preferências de configuração** (ativar/desativar
funcionalidades, intensidade dos efeitos, nome configurável e intervalo do áudio).
Estes dados **nunca saem do dispositivo** e **nunca são partilhados** com o programador
ou com terceiros.

## Permissões

- **`storage`** — usada exclusivamente para guardar localmente as preferências acima.
- **Acesso a anfitriões (`<all_urls>`)** — necessário para que o *content script* aplique
  os efeitos visuais e sonoros de personalização (substituição de imagens por recursos
  incluídos no pacote, rotação da página, desfoque, efeitos de scroll, áudio curto ao
  clicar e substituição ocasional de palavras no texto). A extensão **apenas modifica a
  apresentação da página localmente**; não lê, não recolhe e não envia o conteúdo das
  páginas para lado nenhum.

Todos os recursos (imagens e áudio) estão **incluídos no pacote da extensão**. A extensão
não carrega nem executa código remoto.

## Contacto

Para dúvidas sobre esta política, contacte: keysonw4@gmail.com
