# 🧉 Ralph Process: O Ciclo de Confiança

Este documento define como eu (Freddie) e o Ralph (seu Agente de Lógica) vamos trabalhar juntos no **Botchê** para garantir automação com segurança.

## 🔄 O Fluxo de Trabalho (Pipeline Concluído)

1.  **Desenvolvimento em Branch**: Todas as Ralphadas agora começam em um ramo separado (`feat/` ou `fix/`).
2.  **Criação de PR**: Eu abro um Pull Request detalhando cada mudança para que nada passe batido.
3.  **PR-Critic (O Revisor Gaudério)**:
    *   O **PR-Critic** (rodando localmente ou no Railway) analisa o diff.
    *   Ele procura bugs, falhas de lógica e garante que o código está "nos trinque".
4.  **Aprovação & Merge**: Após a revisão do PR-Critic, o código é mesclado na `main` e o deploy é disparado automaticamente.

## ✅ Missões Concluídas
1. **Refinamento de UI**: Testamos o pipeline com sucesso na branch `fix/ui-refinement-and-mobile-fixes`.
2. **Sistema de Score**: Implementamos a pontuação automática no PR-Critic e a integração com o servidor do Botchê.

**Próxima Ralphada**: Configurar o Botchê para recusar merges automáticos se o score for < 80.

**Viva o tranco da automação inteligente!**
