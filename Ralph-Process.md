# 🧉 Ralph Process: O Ciclo de Confiança

Este documento define como eu (Freddie) e o Ralph (seu Agente de Lógica) vamos trabalhar juntos no **Botchê** para garantir automação com segurança.

## 🔄 O Fluxo de Trabalho (Pipeline Concluído)

1.  **Desenvolvimento em Branch**: Todas as Ralphadas agora começam em um ramo separado (`feat/` ou `fix/`).
2.  **Criação de PR**: Eu abro um Pull Request detalhando cada mudança para que nada passe batido.
3.  **PR-Critic (O Revisor Gaudério)**:
    *   O **PR-Critic Oficial (Railway)** analisa o diff.
    *   Ele gera uma **nota de 0 a 100** e comenta no PR.
4.  **Aprovação & Merge**: 
    *   Se o Score for **>= 80**, o código é considerado "Bagual" e o merge é feito.
    *   Se for **< 80**, o Freddie volta pra lida pra consertar as buchas apontadas.

## ✅ Missões Concluídas
1. **Refinamento de UI**: Melhoria nos botões e limpeza do cabeçalho mobile.
2. **Sistema de Score**: PR-Critic agora avalia a qualidade técnica.
3. **Autenticação Segura**: Implementação do Clerk no Backend (JWT Verification). **Score: 90/100** 🏆

**Viva a automação com responsabilidade!**
