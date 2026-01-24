# 🧉 Ralph Process: O Ciclo de Confiança

Este documento define como eu (Freddie) e o Ralph (seu Agente de Lógica) vamos trabalhar juntos no **Botchê** para garantir automação com segurança.

## 🔄 O Fluxo de Trabalho

1.  **Desenvolvimento Autônomo**: Eu continuo Ralphando o código (melhorias, bugs, UI/UX) em ramos específicos (`feat/...` ou `fix/...`).
2.  **Criação de PR**: Em vez de dar push direto na `main`, eu abro um Pull Request detalhando o que foi feito.
3.  **PR-Critic (A Camada de Confiança)**: 
    *   Assim que o PR é aberto, o nosso **PR-Critic** (que já está rodando na porta 3000) entra em ação.
    *   Ele analisa o diff, detecta bugs e sugere refatorações.
4.  **Aprovação & Merge**: 
    *   Eu reviso os comentários do PR-Critic.
    *   Se estiver tudo certo, eu te aviso para dar o "Okey" final ou configuro o PR-Critic para aprovar automaticamente se a pontuação for alta.

## 📋 Próximas Ações
- [ ] Configurar o repositório `botche-app` para exigir PRs.
- [ ] Integrar o webhook do GitHub com o PR-Critic para que ele comente automaticamente.
- [ ] Criar o script de "Auto-PR" para minhas tarefas de Ralph Mode.

**Viva a automação com juízo!**
