# Changelog — ForestFlow (Linhagem SPARK)

Todos os cambios notáveis deste projeto serão documentados neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere a [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-05-31

### Adicionado
- Sistema completo de cadastro de membros familiares
- Visualização interativa em árvore genealógica com SVG
- Rastreamento detalhado de sobrenomes (herdados, atuais, transmitidos)
- Sistema de filtragem por sobrenome com destaque visual
- Alertas visuais para identificação de linhagem interrompida
- Controles de zoom e pan para navegação em árvores extensas
- Painel lateral de detalhes com informações completas de membros
- Sistema de conexões dinâmicas entre membros familiares
- Exportação de dados em formato JSON para backup
- Interface profissional com tema escuro
- Header compacto com logo e texto alinhados horizontalmente
- Sistema de organização por gerações
- Validação de integridade de dados genealógicos
- Design responsivo para diferentes tamanhos de tela

### Alterado
- Layout do header para formato horizontal compacto (64px de altura)
- Redimensionamento da logo para 40px de altura
- Organização lateral de logo e texto no header
- Esquema de cores completo atualizado para tema escuro profissional
- Posicionamento de tree-container e details-panel para header compacto
- Remoção de todas as cores brancas residuais no tema escuro
- Fontes ajustadas para hierarquia visual adequada (título 1.25rem, descrição 0.75rem)

### Corrigido
- Posicionamento de painéis após redimensionamento do header
- Ajuste de top positions para tree-container (64px)
- Ajuste de top positions para details-panel (64px)
- Remoção de referências a cores brancas no CSS
- Consistência de cores em todo o sistema (tema escuro)

### Documentação
- Adicionado README.md com instruções completas de uso
- Adicionado LICENSE com licença MIT oficial
- Adicionado ABOUT.md com visão geral e filosofia do projeto
- Adicionado ARCHITECTURE.md com detalhes técnicos da arquitetura
- Adicionado CONTRIBUTING.md com guia de contribuição
- Adicionado CHANGELOG.md com registro de versões
- Adicionado cabeçalhos de copyright em todos os arquivos do projeto

---

## Próximas Versões (Planejado)

### [1.1.0] - Planejado
- Importação de dados de formatos GEDCOM e CSV
- Exportação em múltiplos formatos (PDF, imagens)
- Sistema de busca avançada com filtros complexos
- Adição de fotos e documentos a membros
- Temas personalizáveis (claro/escuro, cores)

### [1.2.0] - Planejado
- Layouts alternativos de visualização (circular, hierárquico)
- Sistema de notas e comentários em membros
- Linha do tempo familiar interativa
- Mapas geográficos de migração familiar

### [2.0.0] - Planejado
- Modo colaborativo para edição em tempo real
- Integração opcional com armazenamento em nuvem
- Aplicativo mobile nativo
- Análise estatística de linhagem

---

**Convenções de Tags:**
- **Adicionado**: Novos recursos
- **Alterado**: Mudanças em funcionalidades existentes
- **Removido**: Recursos removidos
- **Corrigido**: Correções de bugs
- **Segurança**: Correções de vulnerabilidades
- **Documentação**: Alterações em documentação

---

**PROPRIETÁRIO**: Mauricio Spark  
**LINHAGEM**: SPARK  
**COPYRIGHT**: © 2026 / Mauricio Spark. Todos os direitos reservados.
